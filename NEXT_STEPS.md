# Next Steps - After Code Parsing Implementation

Congratulations! You've implemented the critical code parsing feature. Here's what to do next.

## Current Status

✅ **Core system is complete:**
- Email webhook receiver
- Claude AI integration (evaluation + code generation)
- GitHub API integration (branch/PR creation)
- **Code change parsing** (newly implemented!)
- Comprehensive logging

⚠️ **Next priorities:**
1. Test the system end-to-end
2. Deploy to production
3. Add optional enhancements

## Phase 3: Testing (You Are Here)

### Prerequisites for Testing

**Node.js Version Issue:**
The project requires Node 22+, but your system has Node 16. You have two options:

**Option A: Upgrade Node.js** (Recommended)
```bash
# Using Homebrew (macOS)
brew install node@22
brew link node@22 --overwrite

# OR using nvm
nvm install 22
nvm use 22
nvm alias default 22

# Verify
node --version  # Should be v22.x.x
```

**Option B: Use Node via Docker**
```bash
docker run -it -v $(pwd):/app -w /app node:22-alpine npm run dev
```

Once you have Node 22+, continue below.

### Step 1: Start the Development Server

```bash
npm run dev
```

Expected output:
```
  ▲ Next.js 15.5.12
  - Local:        http://localhost:3000
```

### Step 2: Verify the Webhook Endpoint

In another terminal:

```bash
curl http://localhost:3000/api/email
```

Expected response:
```json
{"status":"ok","service":"email-webhook"}
```

### Step 3: Test Code Parsing with Webhook

Send a test request to the webhook:

```bash
curl -X POST http://localhost:3000/api/email \
  -H "Content-Type: application/json" \
  -d '{
    "type": "email.delivered",
    "data": {
      "email_id": "test-1",
      "email": "client@example.com",
      "subject": "Add a console.log function",
      "body": "Please add a simple console.log function to index.ts that outputs hello world"
    }
  }'
```

### Step 4: Monitor the Logs

Run with debug logging to see what's happening:

```bash
LOG_LEVEL=debug npm run dev
```

You should see:
1. Request received log
2. AI evaluation (Claude API call)
3. Code generation (Claude API call)
4. File parsing results
5. PR creation attempt

### Step 5: Check GitHub

If everything worked:
1. Go to your GitHub repository
2. Look for a new branch named `ai-agent/[timestamp]-[random]`
3. Look for a new Pull Request with title `AI: Add a console.log function`

## What Can Go Wrong & How to Fix It

### Issue: "Cannot find module" errors

**Solution:**
```bash
# Clear Next.js cache and rebuild
rm -rf .next
npm run build
```

### Issue: Claude API authentication fails

**Check in logs:** Look for `ANTHROPIC_API_KEY` errors

**Fix:**
1. Verify API key in `.env.local`
2. Check key format starts with `sk-ant-`
3. No extra spaces or newlines

```bash
cat .env.local | grep ANTHROPIC_API_KEY
```

### Issue: GitHub authentication fails

**Check in logs:** Look for GitHub API errors

**Fix:**
1. Verify token in `.env.local`
2. Check token hasn't expired
3. Verify token has `repo` scope

```bash
# Test GitHub token
curl -H "Authorization: token YOUR_TOKEN" \
  https://api.github.com/user
```

### Issue: PR not created (but no errors)

**This usually means the code parsing didn't work**

**Solution:**
1. Check the logs for parsing results
2. Run with debug logging: `LOG_LEVEL=debug npm run dev`
3. Look for: "Successfully parsed X file changes"

If it says 0 files, Claude's response format isn't matching our parser. Check the actual response in the logs.

### Issue: "You are using Node.js 16.15.1"

**Solution:** Upgrade Node.js as shown in Prerequisites section above.

## Phase 4: Deploy to Production

Once testing works locally, deploy it:

### Option 1: Vercel (Easiest for Next.js)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Follow the prompts to:
1. Link to your GitHub account
2. Configure environment variables
3. Deploy

Then:
1. Get your Vercel URL
2. Configure Resend webhook to point to: `https://your-vercel-url.vercel.app/api/email`

### Option 2: Self-Hosted (Docker)

Create `Dockerfile`:
```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t dev-agent .
docker run -p 3000:3000 --env-file .env.local dev-agent
```

### Option 3: Self-Hosted (Traditional)

```bash
# Build
npm run build

# Install PM2 for process management
npm install -g pm2

# Start
pm2 start "npm start" --name "dev-agent"

# View logs
pm2 logs dev-agent

# Restart on reboot
pm2 startup
pm2 save
```

## Phase 5: Connect Resend Webhooks

### Step 1: Get Your Public URL

If using Vercel:
- URL is shown during deployment: `https://dev-agent-xxx.vercel.app`

If self-hosted:
- Use ngrok for testing: `ngrok http 3000`
- Or use your domain name

### Step 2: Configure Resend Webhook

1. Go to https://dashboard.resend.com/webhooks
2. Click "Add Webhook"
3. Fill in:
   - **URL**: `https://your-url.com/api/email`
   - **Events**: Select `email.delivered`
4. Click "Create"
5. Test from Resend dashboard

### Step 3: Send a Real Email Request

1. Compose email to your Resend-configured address
2. Include request in the body
3. Resend captures and sends webhook
4. Your agent processes it
5. PR appears on GitHub!

## Phase 6: Optional Enhancements

### Add Database Support

Track all requests and PRs:

```bash
npm install prisma @prisma/client
npx prisma init
```

Then implement:
- Request storage
- PR tracking
- Request history
- Statistics

See `IMPLEMENTATION.md` section 3 for details.

### Add Email Notifications

Send clients updates:

```typescript
// Example: Send confirmation when PR created
await sendNotificationEmail(request.fromEmail, 'pr_created', {
  prUrl: pr.url,
  subject: request.subject
});
```

See `IMPLEMENTATION.md` section 4 for details.

### Build Admin Dashboard

Create UI to manage requests:

Routes to add:
- `/dashboard` - Main overview
- `/dashboard/requests` - View all requests
- `/dashboard/requests/[id]` - Request details
- `/dashboard/prs` - View PRs
- `/dashboard/settings` - Configuration

## Architecture After Deployment

```
Client Email
    ↓
Resend Webhook (24/7)
    ↓
Your Vercel/Server Instance
    ↓
Claude API (AI decisions)
    ↓
GitHub API (Create PR)
    ↓
Pull Request on GitHub
    ↓
You review & merge
```

## Monitoring Production

### Vercel Monitoring

```bash
# View real-time logs
vercel logs

# View deployments
vercel list

# View analytics
# Go to https://vercel.com/dashboard
```

### Self-Hosted Monitoring

```bash
# View logs
pm2 logs dev-agent

# Monitor resource usage
pm2 monit

# Check status
pm2 status
```

### What to Monitor

1. **Error Rate**: Check logs for failures
2. **API Usage**: Monitor Claude API costs
3. **Rate Limits**: GitHub has 5000 req/hour limit
4. **Request Queue**: If overloaded, consider adding queue system

## Success Checklist

Before considering it "done":

- [x] Code parsing implemented
- [ ] Server runs with Node 22+
- [ ] Health endpoint responds
- [ ] Test webhook works
- [ ] Claude API calls succeed
- [ ] GitHub API calls succeed
- [ ] PR created on test repository
- [ ] Deployed to production
- [ ] Resend webhook configured
- [ ] Real email triggers PR creation

## Costs

- **Claude API**: ~$0.01-0.05 per request
- **GitHub**: Free (included)
- **Resend**: Free tier (~100 emails/day)
- **Hosting**:
  - Vercel: Free tier or $20+/month
  - Self-hosted: $5-20/month (VPS)

## Next If Successful

Once the basic system works (Phase 3-5):

1. **Database Integration** (1-2 hours)
   - Track requests and outcomes
   - Enable admin features

2. **Email Notifications** (30-60 min)
   - Confirm receipt
   - Share PR link
   - Notify on merge

3. **Admin Dashboard** (2-4 hours)
   - View requests
   - Review decisions
   - Manual overrides
   - Statistics

4. **Advanced Features** (ongoing)
   - Multiple repository support
   - Custom AI prompts
   - Rate limiting
   - Analytics

## Still Stuck?

1. Check logs with `LOG_LEVEL=debug`
2. Read relevant section in `IMPLEMENTATION.md`
3. Review `README.md` for full reference
4. Check `QUICKSTART.md` for common issues

---

**You're very close!** With code parsing implemented, the core system is complete. The next step is just testing with Node 22+ and deploying. 🚀
