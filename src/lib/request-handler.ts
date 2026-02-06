import logger from './logger';
import { evaluateRequest, generateCodeChanges } from './ai-agent';
import { createPullRequest, getBranchName, getRepositoryContext } from './github';
import { ClientRequest } from '@/types';

export async function handleClientRequest(request: ClientRequest): Promise<void> {
  try {
    logger.info(
      { requestId: request.id, subject: request.subject },
      'Processing client request'
    );

    // Step 1: Evaluate if we can handle this request
    const decision = await evaluateRequest(request);

    if (!decision.canHandle || decision.requiresHumanReview) {
      logger.info(
        {
          requestId: request.id,
          canHandle: decision.canHandle,
          requiresHumanReview: decision.requiresHumanReview,
          reasoning: decision.reasoning,
        },
        'Request cannot be handled autonomously'
      );

      // TODO: Send notification email to admin/client
      return;
    }

    // Step 2: Get repository context
    logger.info({ requestId: request.id }, 'Fetching repository context');
    const repoContext = await getRepositoryContext();

    // Step 3: Generate code changes
    logger.info(
      { requestId: request.id },
      'Generating code changes using Claude'
    );
    const codeChangesDescription = await generateCodeChanges(
      request,
      repoContext
    );

    // Step 4: Parse the code changes and create files
    // TODO: Implement parsing of Claude's response to extract file changes
    const files = parseCodeChanges(codeChangesDescription);

    // Step 5: Create a pull request with the changes
    const branch = getBranchName();
    logger.info(
      { requestId: request.id, branch },
      'Creating pull request with changes'
    );

    const pr = await createPullRequest(
      `AI: ${request.subject}`,
      `
## Automated Changes

This pull request was automatically generated in response to the following client request:

**Subject:** ${request.subject}

**From:** ${request.fromName} <${request.fromEmail}>

**Request Details:**
${request.body}

---

**Agent Summary:**
- Complexity: ${decision.estimatedComplexity}
- Confidence: ${Math.round(decision.confidence * 100)}%

Please review the changes carefully before merging.
      `,
      branch,
      files
    );

    logger.info(
      {
        requestId: request.id,
        prUrl: pr.url,
        prNumber: pr.id,
      },
      'Pull request created successfully'
    );

    // TODO: Send notification email to client/admin with PR link
  } catch (error) {
    logger.error(
      {
        error,
        requestId: request.id,
      },
      'Error processing client request'
    );
    throw error;
  }
}

interface FileChange {
  path: string;
  content: string;
  operation: 'create' | 'modify' | 'delete';
}

function parseCodeChanges(description: string): FileChange[] {
  const files: FileChange[] = [];

  // Pattern 1: Markdown file headers with code blocks
  // Matches: ## File: path/to/file.ext or # FILE: or ## Create path/to/file
  const fileHeaderRegex = /^#+\s+(?:FILE|File|CREATE|MODIFY|Create|Modify):\s*(.+?)$/gmi;

  const matches = Array.from(description.matchAll(fileHeaderRegex));

  for (let i = 0; i < matches.length; i++) {
    const headerMatch = matches[i];
    const filePath = headerMatch[1].trim();
    const startPos = headerMatch.index! + headerMatch[0].length;

    // Find the end position (next file header or end of string)
    const nextHeaderPos =
      i < matches.length - 1 ? matches[i + 1].index : description.length;
    const fileSection = description.substring(startPos, nextHeaderPos);

    // Extract content from code blocks
    const codeBlockRegex = /```(?:\w+)?\n([\s\S]*?)\n```/;
    const codeMatch = fileSection.match(codeBlockRegex);

    if (codeMatch && codeMatch[1]) {
      const content = codeMatch[1];

      // Determine operation type
      let operation: 'create' | 'modify' | 'delete' = 'modify';
      if (headerMatch[0].includes('CREATE')) {
        operation = 'create';
      } else if (headerMatch[0].includes('DELETE') || content.trim() === '') {
        operation = 'delete';
      }

      files.push({
        path: filePath,
        content,
        operation,
      });

      logger.debug(
        { path: filePath, operation },
        'Parsed file change from Claude response'
      );
    }
  }

  // Pattern 2: File markers with inline content
  // Matches: File: path/to/file or CREATE path/to/file
  const inlineFileRegex =
    /(?:^|\n)(?:CREATE|MODIFY|DELETE)\s+(.+?)\n([\s\S]*?)(?=\n(?:CREATE|MODIFY|DELETE|File:)|$)/gm;

  let inlineMatch;
  while ((inlineMatch = inlineFileRegex.exec(description)) !== null) {
    const filePath = inlineMatch[1].trim();
    const content = inlineMatch[2].trim();

    const operation = inlineMatch[0].includes('DELETE')
      ? 'delete'
      : inlineMatch[0].includes('CREATE')
        ? 'create'
        : 'modify';

    // Avoid duplicates
    if (!files.some((f) => f.path === filePath)) {
      files.push({
        path: filePath,
        content: operation === 'delete' ? '' : content,
        operation,
      });

      logger.debug(
        { path: filePath, operation },
        'Parsed inline file change from Claude response'
      );
    }
  }

  // Pattern 3: Deletion markers
  // Matches: DELETE: path/to/file or Remove path/to/file
  const deleteRegex = /(?:DELETE|Remove):\s*(.+?)(?:\n|$)/g;

  let deleteMatch;
  while ((deleteMatch = deleteRegex.exec(description)) !== null) {
    const filePath = deleteMatch[1].trim();

    if (!files.some((f) => f.path === filePath)) {
      files.push({
        path: filePath,
        content: '',
        operation: 'delete',
      });

      logger.debug({ path: filePath }, 'Parsed file deletion from Claude response');
    }
  }

  if (files.length === 0) {
    logger.warn(
      { responseLength: description.length },
      'No file changes parsed from Claude response - returning empty list'
    );
  } else {
    logger.info(
      { fileCount: files.length },
      'Successfully parsed file changes from Claude response'
    );
  }

  return files;
}
