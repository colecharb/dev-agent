# AI Development Agent

An intelligent system that receives client requests via email, evaluates them using Claude AI, and automatically creates pull requests for approved changes. Built with Next.js, TypeScript, and modern AI/Git tooling.

## Features

- **Email Integration**: Receive client requests via Resend webhooks
- **AI-Powered Evaluation**: Uses Claude to determine if requests can be handled autonomously
- **Code Generation**: Claude generates appropriate code changes based on requests
- **Automated PR Creation**: Creates GitHub pull requests with AI-generated changes
- **Safety First**: Evaluates complexity and risks before acting
- **Comprehensive Logging**: Track all operations with detailed logs
- **Future Dashboard**: Extensible Next.js setup for eventual UI additions

## Architecture

```
Client Email
    ↓
Resend Webhook → /api/email
    ↓
AI Agent (Claude)
    ├─ Evaluate Request
    ├─ Generate Code Changes
    └─ Create Pull Request on GitHub
    ↓
Review Queue (Human)
```

## Prerequisites

- Node.js v22+ (or update via nvm using `.nvmrc`)
- npm or yarn
- GitHub account with a repository
- Anthropic API key (Claude access)
- Resend account (or other email service)

## Installation

1. **Clone or set up the project**:

```bash
cd /Users/Cole/Documents/dev-agent
npm install
```

2. **Create environment file**:

```bash
cp .env.example .env.local
```

3. **Configure environment variables**:

Edit `.env.local` with your credentials:

```env
ANTHROPIC_API_KEY=your_anthropic_key
GITHUB_TOKEN=your_github_token
GITHUB_OWNER=your_username_or_org
GITHUB_REPO=target_repository_name
RESEND_API_KEY=your_resend_key
NODE_ENV=development
LOG_LEVEL=info
PORT=3000
```

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

The server will run on `http://localhost:3000`.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── email/
│   │       └── route.ts          # Email webhook endpoint
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   └── globals.css              # Global styles
├── lib/
│   ├── ai-agent.ts              # Claude integration for evaluation & code gen
│   ├── env.ts                   # Environment configuration
│   ├── github.ts                # GitHub API integration
│   ├── logger.ts                # Pino logging setup
│   └── request-handler.ts       # Main request processing logic
├── types/
│   └── index.ts                 # TypeScript type definitions
└── [other config files]
```

## API Endpoints

### Email Webhook

**POST** `/api/email`

Receives email events from Resend.

**Example Payload**:
```json
{
  "type": "email.delivered",
  "data": {
    "email_id": "123",
    "email": "client@example.com",
    "subject": "Add dark mode to dashboard",
    "body": "Please implement a dark mode toggle in the settings...",
    "timestamp": "2024-02-05T18:00:00Z"
  }
}
```

**Response**:
```json
{
  "received": true,
  "id": "email-123"
}
```

### Health Check

**GET** `/api/email`

Returns service status.

```json
{
  "status": "ok",
  "service": "email-webhook"
}
```

## How It Works

### 1. Request Reception

Client sends an email to a configured address. Resend captures and webhooks the email to `/api/email`.

### 2. AI Evaluation

The `evaluateRequest()` function sends the request to Claude, which returns:

- `canHandle`: Whether the agent can handle this autonomously
- `confidence`: Confidence level (0-1)
- `reasoning`: Explanation of the decision
- `estimatedComplexity`: "simple", "moderate", or "complex"
- `requiresHumanReview`: Safety flag

### 3. Code Generation

If approved, `generateCodeChanges()` uses Claude to:

- Analyze the request
- Get repository context (README, package.json, etc.)
- Generate appropriate code changes

### 4. Pull Request Creation

`createPullRequest()` handles:

- Creating a feature branch
- Committing file changes
- Opening a GitHub PR for review

### 5. Human Review

All PRs are created in draft status for human review before merging.

## Configuration Details

### GitHub Setup

1. Create a personal access token:
   - Go to Settings → Developer settings → Personal access tokens
   - Create token with `repo` scope
   - Copy to `GITHUB_TOKEN`

2. Set repository details:
   - `GITHUB_OWNER`: Your username or organization
   - `GITHUB_REPO`: Target repository name

### Resend Setup

1. Sign up at [resend.com](https://resend.com) (free tier available)
2. Create an API key
3. Set up webhook to `https://your-domain.com/api/email`
4. Copy API key to `RESEND_API_KEY`

### Anthropic Setup

1. Get API key from [console.anthropic.com](https://console.anthropic.com)
2. Set `ANTHROPIC_API_KEY` in environment

## TODO / Roadmap

### High Priority

- [ ] **Code Change Parsing**: Implement parsing of Claude's responses to extract file changes
  - Parse markdown code blocks
  - Extract file paths
  - Map to create/modify/delete operations

- [ ] **Email Parsing**: Extract repository information and detailed context from emails
  - Support custom email formats
  - Extract repository URLs/references
  - Parse attachments if needed

### Medium Priority

- [ ] **Database Integration**: Track requests and PR status
  - Use SQLite, PostgreSQL, or MongoDB
  - Store request history
  - Track PR outcomes

- [ ] **Email Notifications**: Send status updates to clients
  - Request received confirmation
  - PR created notification with link
  - Result notifications (merged/closed)

- [ ] **Admin Dashboard**: Web UI to manage requests
  - View pending requests
  - Review AI decisions
  - Override decisions
  - Track statistics

### Lower Priority

- [ ] **GitLab Support**: Add support for GitLab repositories
- [ ] **Multiple Repository Support**: Handle requests for different repos
- [ ] **Commit Message Generation**: Better commit messages from Claude
- [ ] **Error Recovery**: Automatic retry logic
- [ ] **Rate Limiting**: Implement rate limits for stability
- [ ] **Audit Logging**: Detailed audit trail for compliance

## Error Handling

The system includes comprehensive error handling:

- Invalid environment variables fail fast at startup
- All async operations log failures
- Failed requests don't block the webhook
- Errors are categorized (auth, parsing, API limits, etc.)

## Security Considerations

- GitHub tokens should be stored securely (use secrets manager in production)
- Validate email sources before processing
- All PRs are created in draft status for review
- Limited to specified repository
- Request evaluation includes risk assessment

## Testing

```bash
# Manual webhook testing
curl -X POST http://localhost:3000/api/email \
  -H "Content-Type: application/json" \
  -d '{
    "type": "email.delivered",
    "data": {
      "email_id": "test-123",
      "email": "test@example.com",
      "subject": "Test request",
      "body": "This is a test"
    }
  }'
```

## Deployment

### Vercel (Recommended for Next.js)

```bash
npm i -g vercel
vercel
```

Set environment variables in Vercel dashboard.

### Docker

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

```bash
docker build -t dev-agent .
docker run -p 3000:3000 --env-file .env.local dev-agent
```

### Self-Hosted

```bash
npm run build
npm start
```

Use process manager like PM2 in production.

## Contributing

1. Follow TypeScript strict mode
2. Add types for new features
3. Update README for changes
4. Keep error handling comprehensive
5. Log important operations

## License

MIT

## Support

For issues or questions, refer to the configuration sections above and check logs with:

```bash
LOG_LEVEL=debug npm run dev
```

Detailed logs will help diagnose issues.

---

**Note**: This is a foundation for an AI development agent. The TODO section outlines key features needed before production deployment.
