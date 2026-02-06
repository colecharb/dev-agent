export default function Home() {
  return (
    <main style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>AI Development Agent</h1>
      <p>
        This service processes client email requests and automatically creates
        pull requests when the AI determines it can handle the request safely.
      </p>

      <section style={{ marginTop: '30px' }}>
        <h2>Configuration</h2>
        <p>
          Ensure you have set up all required environment variables in your{' '}
          <code>.env.local</code> file:
        </p>
        <ul>
          <li>ANTHROPIC_API_KEY</li>
          <li>GITHUB_TOKEN</li>
          <li>GITHUB_OWNER</li>
          <li>GITHUB_REPO</li>
          <li>RESEND_API_KEY</li>
        </ul>
      </section>

      <section style={{ marginTop: '30px' }}>
        <h2>Email Webhook</h2>
        <p>
          Configure your Resend account to send webhooks to:{' '}
          <code>/api/email</code>
        </p>
        <p>
          This service will automatically process incoming email requests and
          create pull requests for eligible changes.
        </p>
      </section>

      <section style={{ marginTop: '30px' }}>
        <h2>Features</h2>
        <ul>
          <li>
            Email webhook integration with Resend for receiving client requests
          </li>
          <li>
            AI-powered request evaluation using Claude to determine if requests
            can be handled autonomously
          </li>
          <li>Code generation using Claude API</li>
          <li>Automatic pull request creation on GitHub</li>
          <li>Comprehensive logging and monitoring</li>
        </ul>
      </section>

      <section style={{ marginTop: '30px' }}>
        <h2>Next Steps</h2>
        <ul>
          <li>Implement email parsing to extract requests from emails</li>
          <li>Build code change parsing from Claude responses</li>
          <li>Add database layer for tracking requests and PRs</li>
          <li>Create admin dashboard to review and manage requests</li>
          <li>Add email notifications for request status updates</li>
        </ul>
      </section>
    </main>
  );
}
