import { Octokit } from 'octokit';
import { getEnv } from './env';
import logger from './logger';
import { PullRequestDetails } from '@/types';

const env = getEnv();
const octokit = new Octokit({
  auth: env.GITHUB_TOKEN,
});

export async function createPullRequest(
  title: string,
  description: string,
  branch: string,
  files: Array<{
    path: string;
    content: string;
    operation: 'create' | 'modify' | 'delete';
  }>
): Promise<PullRequestDetails> {
  try {
    // First, get the default branch SHA
    const mainBranch = await octokit.rest.repos.getBranch({
      owner: env.GITHUB_OWNER,
      repo: env.GITHUB_REPO,
      branch: 'main',
    });

    const baseSha = mainBranch.data.commit.sha;

    // Create a new branch
    await octokit.rest.git.createRef({
      owner: env.GITHUB_OWNER,
      repo: env.GITHUB_REPO,
      ref: `refs/heads/${branch}`,
      sha: baseSha,
    });

    // Create/update files in the branch
    for (const file of files) {
      if (file.operation === 'delete') {
        // Get the current file SHA for deletion
        const currentFile = await octokit.rest.repos.getContent({
          owner: env.GITHUB_OWNER,
          repo: env.GITHUB_REPO,
          path: file.path,
          ref: branch,
        });

        if (Array.isArray(currentFile.data)) {
          throw new Error('Unexpected directory response');
        }

        await octokit.rest.repos.deleteFile({
          owner: env.GITHUB_OWNER,
          repo: env.GITHUB_REPO,
          path: file.path,
          message: `Delete ${file.path}`,
          sha: currentFile.data.sha,
          branch,
        });
      } else {
        // For create and modify
        let sha: string | undefined;

        try {
          const existingFile = await octokit.rest.repos.getContent({
            owner: env.GITHUB_OWNER,
            repo: env.GITHUB_REPO,
            path: file.path,
            ref: branch,
          });

          if (!Array.isArray(existingFile.data)) {
            sha = existingFile.data.sha;
          }
        } catch (error) {
          // File doesn't exist, which is fine for create operation
        }

        await octokit.rest.repos.createOrUpdateFileContents({
          owner: env.GITHUB_OWNER,
          repo: env.GITHUB_REPO,
          path: file.path,
          message: `${file.operation === 'create' ? 'Create' : 'Update'} ${file.path}`,
          content: Buffer.from(file.content).toString('base64'),
          branch,
          ...(sha && { sha }),
        });
      }
    }

    // Create the pull request
    const pr = await octokit.rest.pulls.create({
      owner: env.GITHUB_OWNER,
      repo: env.GITHUB_REPO,
      title,
      body: description,
      head: branch,
      base: 'main',
    });

    logger.info(
      {
        prNumber: pr.data.number,
        branch,
      },
      'Pull request created successfully'
    );

    return {
      id: String(pr.data.id),
      requestId: '', // Will be filled by caller
      title: pr.data.title,
      description: pr.data.body || '',
      branch,
      url: pr.data.html_url,
      status: 'draft',
    };
  } catch (error) {
    logger.error({ error, branch }, 'Failed to create pull request');
    throw error;
  }
}

export function getBranchName(): string {
  // Generate a unique branch name for the changes
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(7);
  return `ai-agent/${timestamp}-${randomStr}`;
}

export async function getRepositoryContext(): Promise<string> {
  try {
    // Get repository structure and key files for context
    const readmeResponse = await octokit.rest.repos.getContent({
      owner: env.GITHUB_OWNER,
      repo: env.GITHUB_REPO,
      path: 'README.md',
    });

    if (Array.isArray(readmeResponse.data)) {
      return 'Repository structure not available';
    }

    const readmeData = readmeResponse.data as any;
    if (!readmeData.content) {
      return 'Repository structure not available';
    }

    const readmeContent = Buffer.from(
      readmeData.content,
      'base64'
    ).toString('utf-8');

    // Also try to get package.json if it exists
    try {
      const packageJsonResponse = await octokit.rest.repos.getContent({
        owner: env.GITHUB_OWNER,
        repo: env.GITHUB_REPO,
        path: 'package.json',
      });

      if (!Array.isArray(packageJsonResponse.data)) {
        const packageJsonData = packageJsonResponse.data as any;
        if (packageJsonData.content) {
          const packageJsonContent = Buffer.from(
            packageJsonData.content,
            'base64'
          ).toString('utf-8');
          return `README:\n${readmeContent}\n\nPackage.json:\n${packageJsonContent}`;
        }
      }
    } catch (error) {
      // package.json doesn't exist, that's ok
    }

    return readmeContent;
  } catch (error) {
    logger.warn({ error }, 'Could not retrieve repository context');
    return '';
  }
}
