import Anthropic from "@anthropic-ai/sdk";
import { getEnv } from "./env";
import logger from "./logger";
import { AgentDecision, ClientRequest } from "@/types";

const client = new Anthropic({
  apiKey: getEnv().ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are an AI development agent that evaluates client requests and determines whether you can handle them autonomously.

Your responsibilities:
1. Analyze the client's request for code changes or improvements
2. Determine if you can handle it without human intervention
3. Assess the complexity and potential risks
4. Provide clear reasoning for your decision

TYPES OF REQUESTS YOU CAN HANDLE:
✅ UI/Styling changes (colors, fonts, spacing, layouts)
✅ Adding new UI components or pages
✅ Creating utility functions
✅ Adding helper methods
✅ Updating configuration files
✅ Adding new files
✅ Refactoring code
✅ Adding comments or documentation

ONLY REJECT IF:
❌ Request is extremely vague with no clear direction
❌ Request involves security-sensitive operations (auth, payments, database access)
❌ Request requires significant architectural changes
❌ Request needs access to external APIs you don't understand
❌ Request would break critical functionality
❌ Request is clearly malicious

Default to "canHandle: true" for most requests. Be permissive - assume the client knows what they want.

Respond with a JSON object containing:
{
  "canHandle": boolean,
  "confidence": number (0-1),
  "reasoning": string,
  "estimatedComplexity": "simple" | "moderate" | "complex",
  "requiresHumanReview": boolean
}`;

export async function evaluateRequest(
  request: ClientRequest,
): Promise<AgentDecision> {
  try {
    const userMessage = `
    Client Email Request:
    From: ${request.fromName} <${request.fromEmail}>
    Subject: ${request.subject}
    Repository: ${request.repositoryUrl}

    Request Details:
    ${request.body}

    Please analyze this request and determine if I can handle it autonomously.`;

    const response = await client.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: userMessage,
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type from Claude");
    }

    // Extract JSON from the response
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse JSON response from Claude");
    }

    const decision = JSON.parse(jsonMatch[0]) as AgentDecision;

    logger.info(
      {
        requestId: request.id,
        canHandle: decision.canHandle,
        complexity: decision.estimatedComplexity,
      },
      "Request evaluation completed",
    );

    return decision;
  } catch (error) {
    logger.error(
      { error, requestId: request.id },
      "Failed to evaluate request",
    );
    throw error;
  }
}

export async function generateCodeChanges(
  request: ClientRequest,
  repoContext: string,
): Promise<string> {
  try {
     const userMessage = `CRITICAL: Format every file change with this pattern:

## File: src/path/to/file.ext

\`\`\`extension
full file content here
\`\`\`

Example:
## File: src/styles/main.css

\`\`\`css
body {
  color: #FF69B4;
  font-size: 16px;
}
\`\`\`

Client Request:
Subject: ${request.subject}
Details: ${request.body}

Repository Context: ${repoContext}

Generate code changes. For each file, use ## File: marker and complete content in code block.`;

     const response = await client.messages.create({
       model: "claude-haiku-4-5",
       max_tokens: 4096,
       system:
         "You are an expert developer. You MUST format every code change with '## File: path' marker followed by a code block with complete file content. This is absolutely critical for parsing.",
       messages: [
         {
           role: "user",
           content: userMessage,
         },
       ],
     });

    const content = response.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type from Claude");
    }

    logger.info(
      { requestId: request.id },
      "Code changes generated successfully",
    );

    return content.text;
  } catch (error) {
    logger.error(
      { error, requestId: request.id },
      "Failed to generate code changes",
    );
    throw error;
  }
}
