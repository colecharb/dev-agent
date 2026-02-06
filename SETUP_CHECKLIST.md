# Setup Checklist

Complete these steps to get your AI Development Agent fully operational.

## Phase 1: Local Setup (15 minutes)

### Prerequisites
- [x] Node.js 22+ installed (check with `node --version`)
- [x] Git installed
- [x] GitHub account
- [x] Code editor (VS Code recommended)

### Project Setup
- [x] Repository cloned
- [x] Run `npm install` successfully
- [x] `.nvmrc` file exists with `22`
- [x] `.env.local` created from `.env.example`

### Environment Configuration

#### Anthropic (Claude API)
- [x] Account created at https://console.anthropic.com
- [x] API key generated
- [x] API key added to `.env.local` as `ANTHROPIC_API_KEY`
- [x] Test: Run `npm run dev` - should not error on startup

#### GitHub Setup
- [x] Test GitHub repository created (or selected)
- [x] Personal access token created at https://github.com/settings/tokens
  - [x] Token has `repo` scope
  - [x] Token has not expired
- [x] Token added to `.env.local` as `GITHUB_TOKEN`
- [x] Repository owner added as `GITHUB_OWNER`
- [x] Repository name added as `GITHUB_REPO`

#### Resend Setup
- [x] Account created at https://resend.com
- [x] API key generated
- [x] API key added to `.env.local` as `RESEND_API_KEY`

### Verification
```bash
# Start dev server
npm run dev

# Expected output:
# - No "Invalid environment variables" error
# - "Ready in Xms" message
# - Server listening on http://localhost:3000
```

- [x] Server starts without errors
- [x] Visit http://localhost:3000 - home page loads
- [x] Test endpoint: `curl http://localhost:3000/api/email`
  - [x] Returns `{"status":"ok","service":"email-webhook"}`

## Phase 2: Feature Implementation (1-2 hours)

### Critical: Code Change Parsing

This is the **most important** missing piece. Without it, PRs won't be created.

- [x] Read "1. Code Change Parsing" section in `IMPLEMENTATION.md`
- [x] Edit `src/lib/request-handler.ts`
- [x] Implement `parseCodeChanges()` function
- [ ] Test with a simple example:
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
        "subject": "Add console.log",
        "body": "Add console.log(\"hello\") to src/test.ts"
      }
    }'
  ```

- [ ] Check GitHub - PR should appear (if parsing works)
- [ ] Monitor logs: `LOG_LEVEL=debug npm run dev`

**Status**: Code parsing is now fully implemented! Supports:
  - Markdown with code blocks (`## File: path/to/file`)
  - Inline CREATE/MODIFY/DELETE markers
  - Multiple file formats
  - Automatic operation detection

### Recommended: Email Notifications

- [ ] Add Resend email sending capability
- [ ] Send receipt confirmation when request arrives
- [ ] Send PR link when created
- [ ] See `IMPLEMENTATION.md` section "4. Email Notifications"

### Optional: Database Integration

- [ ] Choose database (SQLite recommended for quick start)
- [ ] Add request/PR tracking tables
- [ ] Update `request-handler.ts` to log to DB
- [ ] See `IMPLEMENTATION.md` section "3. Database Integration"

## Phase 3: Upgrade Node.js to 22+ (Required)

**IMPORTANT**: Next.js requires Node 22+. You currently have Node 16.

See `NODE_UPGRADE.md` for detailed instructions on upgrading.

**Quick upgrade:**

Option A (Homebrew):
```bash
brew install node@22
brew link node@22 --overwrite
```

Option B (nvm):
```bash
nvm install 22
nvm use 22
nvm alias default 22
```

Verify upgrade:
```bash
node --version  # Should be v22.x.x
npm --version
```

- [ ] Node.js upgraded to 22+
- [ ] Verified with `node --version`
- [ ] Dependencies fresh: `rm -rf node_modules && npm install`

## Phase 4: Testing & Validation (1-2 hours)

### Local Testing (Before Deployment)

- [ ] Start dev server: `npm run dev`
- [ ] Server runs without Node version errors
- [ ] Health check works: `curl http://localhost:3000/api/email`

- [ ] Test webhook with sample request:
  ```bash
  curl -X POST http://localhost:3000/api/email \
    -H "Content-Type: application/json" \
    -d '{
      "type": "email.delivered",
      "data": {
        "email_id": "test-1",
        "email": "client@example.com",
        "subject": "Add console.log",
        "body": "Add a console.log function to index.ts"
      }
    }'
  ```

- [ ] Monitor logs: `LOG_LEVEL=debug npm run dev`
  - [ ] Request received log
  - [ ] Claude API evaluation succeeds
  - [ ] Claude API code generation succeeds
  - [ ] File parsing shows: "Successfully parsed X file changes"
  - [ ] GitHub PR creation attempt (may fail if no valid files, but should try)

- [ ] Check your GitHub repository:
  - [ ] New branch created: `ai-agent/[timestamp]-[random]`
  - [ ] New PR opened with test content
  - [ ] PR title: "AI: Add console.log"

## Phase 5: Webhook Integration (30 minutes)

### Resend Configuration
- [ ] Go to https://dashboard.resend.com/webhooks
- [ ] Add webhook endpoint
  - [ ] URL: `https://your-domain.com/api/email` (or Vercel URL)
  - [ ] Events: Select "email.delivered"
- [ ] Test webhook from Resend dashboard
- [ ] Verify request appears in your logs

### Optional: Email Service Setup
- [ ] Configure email address for receiving requests
- [ ] Set up mail forwarding or use Resend's catch-all
- [ ] Test sending email to configured address

## Phase 6: Production Deployment (30-60 minutes)

## Phase 7: Production Deployment (Choose One)

### For Vercel (Recommended)
- [ ] Install Vercel CLI: `npm i -g vercel`
- [ ] Run `vercel` and follow prompts
- [ ] Set environment variables in Vercel dashboard
- [ ] Deploy: `vercel --prod`

### For Self-Hosted
- [ ] Choose hosting provider (AWS, DigitalOcean, Fly.io, etc.)
- [ ] Build project: `npm run build`
- [ ] Set environment variables on server
- [ ] Start with: `npm start`
- [ ] Use PM2 for process management

### For Docker
- [ ] Create Dockerfile from `IMPLEMENTATION.md`
- [ ] Build: `docker build -t dev-agent .`
- [ ] Run: `docker run -p 3000:3000 --env-file .env.local dev-agent`

## Phase 8: Monitoring & Maintenance

### Logging
- [ ] Set `LOG_LEVEL=info` in production
- [ ] Monitor logs for errors
- [ ] Set up log aggregation if needed

### Rate Limiting
- [ ] Consider implementing rate limits
- [ ] Monitor API usage
- [ ] Set up alerts for quota approaching

### Updates
- [ ] Monitor Anthropic, GitHub, and Resend for API changes
- [ ] Keep dependencies updated: `npm update`
- [ ] Review security advisories: `npm audit`

## Post-Setup Tasks

### Admin Dashboard (Future)
- [ ] Plan dashboard routes
- [ ] Design request management UI
- [ ] Add approval/override capability
- [ ] Add statistics and analytics

### Advanced Features (Future)
- [ ] Multi-repository support
- [ ] Custom AI prompts per repository
- [ ] Integration with other services
- [ ] Batch request processing

## Troubleshooting Guide

### Issue: "Invalid environment variables"
```bash
# Verify all required variables are set
cat .env.local

# Should have:
# ANTHROPIC_API_KEY
# GITHUB_TOKEN
# GITHUB_OWNER
# GITHUB_REPO
# RESEND_API_KEY
```

### Issue: "Cannot authenticate with GitHub"
```bash
# Verify token is valid:
curl -H "Authorization: token YOUR_TOKEN" \
  https://api.github.com/user

# Should return your GitHub user info
```

### Issue: "Cannot create pull request"
```bash
# Check repository exists and is accessible
curl -H "Authorization: token YOUR_TOKEN" \
  https://api.github.com/repos/OWNER/REPO

# Check rate limits
curl -H "Authorization: token YOUR_TOKEN" \
  https://api.github.com/rate_limit
```

### Issue: "Claude API key not working"
- Verify key format starts with `sk-ant-`
- Check for trailing whitespace in `.env.local`
- Ensure key hasn't expired in console

### Issue: "Webhook not triggering"
- Ensure server is publicly accessible (not localhost)
- Check webhook URL in Resend dashboard
- Test with: `curl -X POST http://your-url/api/email ...`
- Check Resend webhook logs for errors

## Success Criteria

You're ready when:

- [ ] Server starts without errors
- [ ] Health check endpoint works
- [ ] Test webhook triggers without errors
- [ ] Logs show Claude API calls
- [ ] Logs show GitHub API calls
- [ ] Code parsing is implemented
- [ ] PR successfully created on GitHub
- [ ] All environment variables are set
- [ ] Webhook from Resend is configured

## Estimated Timeline

| Phase | Time | Status |
|-------|------|--------|
| Phase 1: Local Setup | 15 min | ⏳ Start here |
| Phase 2: Implementation | 1-2 hours | Next |
| Phase 3: Webhook Integration | 30 min | After Phase 2 |
| Phase 4: Testing | 30 min | Before production |
| Phase 5: Deployment | 30 min | When ready |
| Phase 6: Monitoring | Ongoing | After deployment |

## Next Steps

1. **Right now**: Complete Phase 1 setup
2. **Within 30 min**: Implement Phase 2 code parsing
3. **Within 2 hours**: Complete Phase 3 webhook setup
4. **Within 3 hours**: Verify everything works (Phase 4)
5. **When ready**: Deploy to production (Phase 5)

---

## Getting Help

If stuck:
1. Check `.env.local` - most issues are config
2. Run with `LOG_LEVEL=debug npm run dev`
3. See `IMPLEMENTATION.md` for detailed guides
4. See `README.md` for full documentation
5. See `QUICKSTART.md` for quick reference

**You've got this! Once Phase 1 is done, you'll have a working AI agent.** ✨
