# Quick Start Guide

Get your AI Development Agent up and running in 5 minutes.

## Prerequisites

- Node.js 22+ (update via `.nvmrc` using nvm/fnm)
- GitHub account with a test repository
- Anthropic API key
- Resend account (free tier available)

## Step 1: Environment Setup (2 min)

```bash
# Copy example config
cp .env.example .env.local

# Edit with your keys
nano .env.local
```

Required variables:
```env
ANTHROPIC_API_KEY=your_key_here
GITHUB_TOKEN=your_token_here
GITHUB_OWNER=your_github_username
GITHUB_REPO=your_test_repo
RESEND_API_KEY=your_key_here
```

**Getting Keys:**

- **Anthropic**: https://console.anthropic.com/keys
- **GitHub Token**: https://github.com/settings/tokens
  - Need `repo` scope
- **Resend**: https://resend.com (free, no credit card needed)

## Step 2: Install Dependencies (1 min)

```bash
npm install
```

## Step 3: Start Development Server (1 min)

```bash
npm run dev
```

Visit http://localhost:3000 to see the home page.

## Step 4: Test the System (1 min)

### Option A: Direct Webhook Test

```bash
curl -X POST http://localhost:3000/api/email \
  -H "Content-Type: application/json" \
  -d '{
    "type": "email.delivered",
    "data": {
      "email_id": "test-1",
      "email": "client@example.com",
      "subject": "Add a console.log to index.ts",
      "body": "Can you add a console.log(\"Hello\") at the top of index.ts?"
    }
  }'
```

### Option B: Monitor Logs

```bash
LOG_LEVEL=debug npm run dev
```

## What Happens Next

When the webhook is received:

1. ✅ Request is validated
2. ✅ Claude evaluates if it can be handled
3. ⚠️ Code changes are generated (Claude)
4. ⚠️ Changes are parsed (TODO - needs implementation)
5. ⚠️ PR is created on GitHub (if parsing works)

## Current Limitations

⚠️ **Code change parsing is not yet implemented**

The system will process requests but won't create PRs until you implement `parseCodeChanges()` in `src/lib/request-handler.ts`.

### To Enable PR Creation:

Edit `src/lib/request-handler.ts` and implement the `parseCodeChanges()` function:

```typescript
function parseCodeChanges(description: string) {
  // Parse Claude's markdown response
  // Extract file paths and content
  // Return file changes array
  
  return [
    {
      path: "src/index.ts",
      content: "console.log('Hello')\n...",
      operation: "modify"
    }
  ];
}
```

See `IMPLEMENTATION.md` for detailed instructions.

## Verify Setup

### Check that everything loads:

```bash
# 1. Test health endpoint
curl http://localhost:3000/api/email

# 2. Check logs
# Should see "Listening on port 3000"

# 3. Verify environment
# App should start without errors about missing env vars
```

### Debug with verbose logging:

```bash
LOG_LEVEL=debug npm run dev
```

## Next: Implement Code Parsing

The critical missing piece is code change parsing. See `IMPLEMENTATION.md` section "1. Code Change Parsing" for how to implement this.

Once that's done, the system will:
1. Create branches
2. Commit changes
3. Open pull requests

All automatically!

## Common First-Time Issues

### "ANTHROPIC_API_KEY not set"

Check `.env.local` exists and has the correct key:
```bash
cat .env.local
```

### "Cannot find module @/lib/request-handler"

TypeScript path alias issue. Rebuild:
```bash
npm run build
```

### Webhook not triggering

If using Resend, ensure your server is accessible:
```bash
# Use ngrok to expose localhost
ngrok http 3000
# Use the ngrok URL in Resend webhooks
```

## What to Do First

After setup works, implement in this order:

1. **Implement `parseCodeChanges()`** - See IMPLEMENTATION.md
2. **Test with a simple example** - Add a single file to test
3. **Connect to Resend** - Set up webhook in Resend dashboard
4. **Try a real email** - Send request via email

## Architecture Overview

```
Email via Resend
    ↓
/api/email webhook
    ↓
evaluateRequest() [Claude API]
    ↓
if approved:
  ├─ generateCodeChanges() [Claude API]
  ├─ parseCodeChanges() [Your code - TODO]
  ├─ createPullRequest() [GitHub API]
  └─ notify user [Resend]
```

## Environment Reference

| Variable | Purpose | Example |
|----------|---------|---------|
| ANTHROPIC_API_KEY | Claude API access | sk-ant-... |
| GITHUB_TOKEN | GitHub API access | ghp_... |
| GITHUB_OWNER | Repository owner | your-username |
| GITHUB_REPO | Repository name | my-app |
| RESEND_API_KEY | Email service | re_... |
| NODE_ENV | Environment | development |
| LOG_LEVEL | Logging detail | info |
| PORT | Server port | 3000 |

## Quick Reference

```bash
# Development
npm run dev

# Production build
npm run build
npm start

# Debugging
LOG_LEVEL=debug npm run dev

# Kill server on port 3000
lsof -ti:3000 | xargs kill -9
```

## Getting Help

- Check logs: `npm run dev` shows all details
- Read `IMPLEMENTATION.md` for detailed guides
- Check `README.md` for configuration details
- Environment errors? Verify `.env.local`

## You're Ready!

Your AI agent is now:
- ✅ Receiving webhooks
- ✅ Using Claude for decisions
- ✅ Connected to GitHub
- ⚠️ Ready for PR creation (once parsing is implemented)

Next step: **Implement code change parsing** (see IMPLEMENTATION.md)
