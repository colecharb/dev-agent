# AI Development Agent - Implementation Guide

This document outlines the current implementation and what you need to do to get started.

## What's Been Built

### Core Infrastructure ✅

1. **Next.js Project Setup**
   - TypeScript configured
   - Environment validation with Zod
   - API route structure ready
   - Global styles and layouts

2. **Service Integrations**
   - **Claude AI**: Request evaluation and code generation
   - **GitHub API**: Branch creation, file updates, PR creation
   - **Resend**: Email webhook support
   - **Logging**: Comprehensive logging with Pino

3. **Type Safety**
   - Full TypeScript types for all domain objects
   - Request, Decision, PR, and Repository types
   - Type-safe environment configuration

4. **API Endpoints**
   - `/api/email` - Webhook receiver (POST)
   - `/api/email` - Health check (GET)

### Core Modules

#### 1. **AI Agent** (`src/lib/ai-agent.ts`)

**Functions:**
- `evaluateRequest()` - Uses Claude to determine if request can be handled autonomously
- `generateCodeChanges()` - Generates code changes based on request and repo context

**Decision Output:**
```typescript
{
  canHandle: boolean,
  confidence: number,
  reasoning: string,
  estimatedComplexity: "simple" | "moderate" | "complex",
  requiresHumanReview: boolean
}
```

#### 2. **GitHub Integration** (`src/lib/github.ts`)

**Functions:**
- `createPullRequest()` - Creates branch, commits files, opens PR
- `getBranchName()` - Generates unique branch names
- `getRepositoryContext()` - Fetches README and package.json for context

#### 3. **Request Handler** (`src/lib/request-handler.ts`)

**Main Flow:**
1. Evaluates request with AI
2. Retrieves repository context
3. Generates code changes
4. Parses changes (TODO)
5. Creates pull request
6. Logs all activities

#### 4. **Email Webhook** (`src/app/api/email/route.ts`)

Receives POST requests from Resend and triggers background processing.

## What Still Needs Implementation

### 🔴 High Priority

#### 1. Code Change Parsing (`parseCodeChanges()`)

**Current Status**: Returns empty array

**What It Should Do**:
- Parse Claude's markdown response
- Extract file paths
- Extract file content
- Determine operation type (create/modify/delete)

**Example Claude Response Format** (customize as needed):
```markdown
## File: src/components/ThemeToggle.tsx

```typescript
// New file with dark mode toggle
...
```

## File: package.json

Update the `dependencies` section to include:
```json
{
  "react-icons": "^5.0.0"
}
```

## Deletion: src/old-unused.ts

This file should be removed.
```

**Implementation Steps**:
1. Use regex to find code blocks with file paths
2. Parse markdown code blocks
3. Determine operation based on context or explicit markers
4. Return structured file array

**Starter Code**:
```typescript
function parseCodeChanges(description: string) {
  const files = [];
  const fileRegex = /## File: (.+?)\n\n([\s\S]*?)(?=## File:|## Deletion:|$)/g;
  
  let match;
  while ((match = fileRegex.exec(description)) !== null) {
    const path = match[1].trim();
    const content = match[2];
    // Extract content from markdown code block...
  }
  return files;
}
```

#### 2. Email Parsing

**Current Status**: Receives raw Resend webhook but doesn't extract repository info

**What It Should Do**:
- Extract repository URL/reference from email body
- Parse request details more intelligently
- Support custom email formats

**Example Enhancement**:
```typescript
interface ParsedEmail {
  repository: string; // Extract from email body or use config
  subject: string;
  body: string;
  requestedChanges: string[];
}
```

### 🟡 Medium Priority

#### 3. Database Integration

**Options**:
- **SQLite** (easiest, good for small apps)
- **PostgreSQL** (scalable, production-ready)
- **MongoDB** (flexible schema)

**Schema to Implement**:
```typescript
// Requests table
interface RequestRecord {
  id: string;
  fromEmail: string;
  subject: string;
  body: string;
  status: string;
  createdAt: Date;
  aiDecision: any;
}

// Pull Requests table
interface PRRecord {
  id: string;
  requestId: string;
  prNumber: number;
  url: string;
  status: string;
  createdAt: Date;
  mergedAt?: Date;
}
```

**Recommended Setup**:
1. Use Prisma ORM for type safety
2. Create `/lib/db.ts` for client
3. Add migrations
4. Update request handler to log to DB

#### 4. Email Notifications

**Services to Integrate**:
- Resend (email sending)
- Postmark (alternative)
- SendGrid (alternative)

**Emails to Send**:
1. Request received acknowledgment
2. PR created with link
3. PR merged/closed notification

**Implementation**:
```typescript
async function sendNotificationEmail(
  to: string,
  type: 'received' | 'pr_created' | 'pr_merged',
  data: any
) {
  // Use Resend API to send email
}
```

### 🟢 Lower Priority

#### 5. Admin Dashboard

**Route Structure**:
```
/dashboard
  /requests
    /[id]
  /prs
    /[id]
  /settings
```

**Features**:
- View all requests
- Review AI decisions
- Manual override capability
- Statistics and metrics
- Request/PR status tracking

## Getting Started

### 1. Set Environment Variables

```bash
# Create .env.local
ANTHROPIC_API_KEY=sk-ant-xxx
GITHUB_TOKEN=ghp_xxx
GITHUB_OWNER=yourname
GITHUB_REPO=target-repo
RESEND_API_KEY=re_xxx
```

### 2. Implement Code Change Parsing

Edit `src/lib/request-handler.ts` and complete `parseCodeChanges()`:

```typescript
function parseCodeChanges(description: string) {
  // TODO: Parse Claude's response and extract files
  // See examples above
}
```

### 3. Test the Email Webhook

```bash
npm run dev

# In another terminal:
curl -X POST http://localhost:3000/api/email \
  -H "Content-Type: application/json" \
  -d '{
    "type": "email.delivered",
    "data": {
      "email_id": "test-1",
      "email": "client@example.com",
      "subject": "Add button component",
      "body": "Please add a reusable button component..."
    }
  }'
```

### 4. Connect Resend Webhooks

1. Go to [Resend Dashboard](https://dashboard.resend.com)
2. Navigate to Webhooks
3. Add webhook: `https://yourdomain.com/api/email`
4. Subscribe to `email.delivered` events

### 5. Implement Next Steps (Based on Priority)

Choose from the high/medium/low priority sections above.

## Key Files to Understand

- **`src/lib/ai-agent.ts`** - How Claude is used
- **`src/lib/github.ts`** - GitHub API interactions
- **`src/lib/request-handler.ts`** - Main orchestration logic
- **`src/app/api/email/route.ts`** - Webhook entry point
- **`.env.example`** - Required configuration

## Testing Strategy

### Unit Tests
```bash
npm install --save-dev jest @types/jest ts-jest
# Create test files alongside source files
```

### Integration Tests
- Test the full flow with mock repositories
- Verify PR creation on test repo
- Test error handling

### Manual Testing
1. Set up test GitHub repo
2. Point app to test repo
3. Send test email to webhook
4. Verify PR appears on GitHub

## Deployment Checklist

- [ ] Environment variables configured
- [ ] Code change parsing implemented
- [ ] Database setup (if using)
- [ ] Email notifications working
- [ ] Error handling tested
- [ ] Logging verified
- [ ] Security review (token storage, access controls)
- [ ] Rate limiting implemented (if needed)
- [ ] Monitoring/alerting setup

## Common Issues & Solutions

### Issue: "Module not found" errors

**Solution**: Ensure you're using the correct path aliases. Check `tsconfig.json` for `@/*` alias configuration.

### Issue: Claude API returns malformed JSON

**Solution**: Update the system prompt in `ai-agent.ts` to be more specific about response format.

### Issue: GitHub PR creation fails

**Solution**:
1. Verify GITHUB_TOKEN has `repo` scope
2. Ensure repository exists
3. Check rate limits: `curl -H "Authorization: token YOUR_TOKEN" https://api.github.com/rate_limit`

### Issue: Resend webhook not triggering

**Solution**:
1. Verify webhook URL is public (not localhost)
2. Check webhook logs in Resend dashboard
3. Ensure POST endpoint is correct

## Next Steps Recommended Order

1. **First**: Implement `parseCodeChanges()` - critical for core functionality
2. **Second**: Add database to track requests (pick SQLite for quick start)
3. **Third**: Implement email notifications so clients get feedback
4. **Fourth**: Add admin dashboard to review and manage requests
5. **Fifth**: Enhance AI evaluation with more sophisticated prompting

## Support Resources

- [Claude API Documentation](https://docs.anthropic.com)
- [GitHub API Documentation](https://docs.github.com/en/rest)
- [Resend Documentation](https://resend.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)

---

**Remember**: The project is now a solid foundation. The main work ahead is implementation-specific (parsing, database, notifications, UI), not infrastructure setup.
