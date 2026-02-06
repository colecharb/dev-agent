# Quick Reference - Commands & Status

## Current Project Status

✅ **COMPLETE & READY TO TEST**

- ✅ Next.js + TypeScript setup
- ✅ Email webhook receiver
- ✅ Claude AI integration
- ✅ GitHub API integration
- ✅ **Code change parsing** (just implemented!)
- ✅ Comprehensive logging
- ✅ Type-safe configuration

⚠️ **BLOCKING ISSUE**: Node.js version
- Current: 16.15.1
- Required: 22+
- See `NODE_UPGRADE.md` for fix

## Files to Know

| File | Purpose | Status |
|------|---------|--------|
| `src/lib/request-handler.ts` | Orchestration + parsing | ✅ Complete |
| `src/lib/ai-agent.ts` | Claude API calls | ✅ Complete |
| `src/lib/github.ts` | GitHub API operations | ✅ Complete |
| `src/app/api/email/route.ts` | Webhook receiver | ✅ Complete |
| `.env.local` | Configuration (create from .env.example) | ⚠️ Your job |

## Essential Commands

### Development
```bash
npm run dev           # Start dev server (needs Node 22+)
npm run build         # Build for production
npm start            # Start production server
npm install          # Install dependencies
npm update           # Update packages
npm audit            # Check security
```

### Testing
```bash
# Health check
curl http://localhost:3000/api/email

# Test webhook
curl -X POST http://localhost:3000/api/email \
  -H "Content-Type: application/json" \
  -d '{
    "type": "email.delivered",
    "data": {
      "email_id": "test-1",
      "email": "client@example.com",
      "subject": "Test request",
      "body": "Add something to main.ts"
    }
  }'

# Debug logging
LOG_LEVEL=debug npm run dev
LOG_LEVEL=info npm run dev
```

### Environment Setup
```bash
# Create config file
cp .env.example .env.local

# Edit config
nano .env.local

# Verify config
cat .env.local
```

### Node.js Management
```bash
# Check current version
node --version

# Using Homebrew
brew install node@22
brew link node@22 --overwrite

# Using nvm
nvm install 22
nvm use 22
nvm alias default 22
```

## Next Steps In Order

1. **Upgrade Node** (10 minutes)
   ```bash
   brew install node@22 && brew link node@22 --overwrite
   node --version  # Verify: should be v22.x.x
   ```

2. **Fresh install** (2 minutes)
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Start server** (1 minute)
   ```bash
   npm run dev
   # Should see: "▲ Next.js 15.5.12" and "Ready in Xms"
   ```

4. **Test endpoint** (1 minute)
   ```bash
   curl http://localhost:3000/api/email
   # Should return: {"status":"ok","service":"email-webhook"}
   ```

5. **Test webhook** (5 minutes)
   - Use the curl command from "Testing" section above
   - Check logs for: "Successfully parsed X file changes"
   - Check GitHub for new PR

6. **Deploy** (30 minutes)
   - See `NEXT_STEPS.md` for Vercel/self-hosted options

## Directory Structure

```
dev-agent/
├── src/
│   ├── app/api/email/route.ts    ← Webhook handler
│   ├── lib/
│   │   ├── request-handler.ts    ← Main logic + parsing
│   │   ├── ai-agent.ts           ← Claude integration
│   │   ├── github.ts             ← GitHub integration
│   │   ├── env.ts                ← Config validation
│   │   └── logger.ts             ← Logging
│   └── types/index.ts            ← Type definitions
├── .env.local                    ← Your configuration (create this!)
├── .env.example                  ← Template
├── .nvmrc                        ← Node 22 version marker
├── package.json                  ← Dependencies
├── tsconfig.json                 ← TypeScript config
├── next.config.js               ← Next.js config
└── docs/
    ├── START_HERE.txt            ← Visual guide
    ├── INDEX.md                  ← Documentation index
    ├── QUICKSTART.md             ← 5-min setup
    ├── NODE_UPGRADE.md           ← Node upgrade guide
    ├── SETUP_CHECKLIST.md        ← Detailed checklist (you are here)
    ├── NEXT_STEPS.md             ← After code parsing
    ├── PROJECT_SUMMARY.md        ← Full overview
    ├── CODE_PARSING_GUIDE.md     ← Parsing details
    ├── IMPLEMENTATION.md         ← Feature guides
    ├── README.md                 ← Complete reference
    └── QUICK_REFERENCE.md        ← This file
```

## Environment Variables

### Required
```env
ANTHROPIC_API_KEY=sk-ant-...        # From console.anthropic.com
GITHUB_TOKEN=ghp_...                # From github.com/settings/tokens
GITHUB_OWNER=your-username          # Your GitHub username
GITHUB_REPO=target-repository       # Repository name
RESEND_API_KEY=re_...               # From resend.com
```

### Optional
```env
NODE_ENV=development                # development or production
LOG_LEVEL=info                      # debug, info, warn, error
PORT=3000                           # Server port
```

## What Each Component Does

### 1. Email Webhook (`src/app/api/email/route.ts`)
- Receives POST from Resend
- Parses request data
- Triggers processing
- Returns acknowledgment

### 2. AI Agent (`src/lib/ai-agent.ts`)
- `evaluateRequest()`: Can we handle this?
- `generateCodeChanges()`: What should we change?
- Uses Claude API
- Returns decisions and code

### 3. GitHub (`src/lib/github.ts`)
- `createPullRequest()`: Create branch & PR
- `getBranchName()`: Generate unique names
- `getRepositoryContext()`: Fetch README/package.json
- Uses GitHub API

### 4. Request Handler (`src/lib/request-handler.ts`)
- Orchestrates the workflow
- `parseCodeChanges()`: ✅ NEWLY IMPLEMENTED!
- Coordinates all services
- Logs everything

### 5. Configuration (`src/lib/env.ts`)
- Validates environment variables
- Provides type-safe config
- Fails fast if config invalid

### 6. Logging (`src/lib/logger.ts`)
- Uses Pino for structured logging
- Debug, info, warn, error levels
- Configurable via `LOG_LEVEL`

## Common Issues & Quick Fixes

| Issue | Fix |
|-------|-----|
| "You are using Node.js 16" | Run `brew install node@22 && brew link node@22 --overwrite` |
| "Cannot find module" | Run `rm -rf .next && npm install` |
| "Invalid environment variables" | Check `.env.local` has all 5 required keys |
| "ANTHROPIC_API_KEY not found" | Add to `.env.local`, restart server |
| "Cannot authenticate with GitHub" | Verify token in `.env.local`, check token hasn't expired |
| "PR not created" | Check logs with `LOG_LEVEL=debug` |
| "Port 3000 already in use" | Kill: `lsof -ti:3000 \| xargs kill -9` |

## Success Indicators

When working correctly, you'll see:

✅ Server starts: `▲ Next.js 15.5.12`
✅ Health check returns: `{"status":"ok","service":"email-webhook"}`
✅ Test webhook log shows: `Successfully parsed X file changes`
✅ GitHub shows new PR: `AI: Test request`
✅ PR has correct files from Claude

## Deployment Options

| Option | Effort | Cost | Best For |
|--------|--------|------|----------|
| Vercel | 5 min | $0-20/mo | Easy, serverless |
| Docker | 15 min | $5-20/mo | Self-hosted VPS |
| Traditional | 10 min | $5-20/mo | Direct server |

## Documentation

| Document | Read When |
|----------|-----------|
| START_HERE.txt | First - visual overview |
| QUICKSTART.md | Quick setup - 5 minutes |
| NODE_UPGRADE.md | Need to upgrade Node |
| SETUP_CHECKLIST.md | Want detailed steps |
| CODE_PARSING_GUIDE.md | Want to understand parsing |
| NEXT_STEPS.md | Ready to test & deploy |
| IMPLEMENTATION.md | Want to add features |
| PROJECT_SUMMARY.md | Want full overview |
| README.md | Complete reference |

## One-Command Setup

After upgrading Node to 22+:

```bash
cd /Users/Cole/Documents/dev-agent && \
rm -rf node_modules package-lock.json && \
npm install && \
npm run dev
```

Then test in another terminal:
```bash
curl http://localhost:3000/api/email
```

## Useful Aliases (Optional)

Add to your shell profile (`~/.zshrc`):

```bash
alias dev-agent='cd /Users/Cole/Documents/dev-agent'
alias dev-start='dev-agent && npm run dev'
alias dev-test='curl http://localhost:3000/api/email'
```

Then you can just:
```bash
dev-agent
npm run dev
```

## Summary

**Status**: ✅ Ready for testing (just upgrade Node first!)

**Next Action**: See `NODE_UPGRADE.md` → `NEXT_STEPS.md`

**Timeline**:
- Node upgrade: 10 min
- Fresh install: 2 min
- Testing: 10 min
- Deployment: 30 min
- **Total: ~1 hour to production**

---

**Questions?** Check the relevant doc above, or ask in the next session!
