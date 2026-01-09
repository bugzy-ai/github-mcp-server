#!/usr/bin/env node

import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { Octokit } from '@octokit/rest';
import dotenv from 'dotenv';
import {
  ListPRsRequestSchema,
  GetPRRequestSchema,
  ListCommitsRequestSchema,
  GetCommitRequestSchema,
  CompareCommitsRequestSchema,
  ListPRsResponseSchema,
  PRDetailSchema,
  ListCommitsResponseSchema,
  CommitDetailSchema,
  CompareResponseSchema,
} from './schemas.js';
import { logger } from './logger.js';

dotenv.config();

if (!process.env.GITHUB_TOKEN) {
  // Exit silently - MCP protocol doesn't allow stderr output
  process.exit(1);
}

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

function createServer(): Server {
  const server = new Server(
    {
      name: 'github-mcp-server',
      version: '0.1.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: 'github_list_prs',
          description:
            'List pull requests in a repository with optional filters for state, base branch, and sorting',
          inputSchema: zodToJsonSchema(ListPRsRequestSchema),
        },
        {
          name: 'github_get_pr',
          description:
            'Get detailed information about a specific pull request including files changed, commits, and review status',
          inputSchema: zodToJsonSchema(GetPRRequestSchema),
        },
        {
          name: 'github_list_commits',
          description:
            'List commits on a branch with optional date range filters',
          inputSchema: zodToJsonSchema(ListCommitsRequestSchema),
        },
        {
          name: 'github_get_commit',
          description:
            'Get detailed information about a specific commit including file changes and stats',
          inputSchema: zodToJsonSchema(GetCommitRequestSchema),
        },
        {
          name: 'github_compare_commits',
          description:
            'Compare two commits, branches, or tags to see what changed between them',
          inputSchema: zodToJsonSchema(CompareCommitsRequestSchema),
        },
      ],
    };
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    try {
      if (!request.params) {
        throw new Error('Params are required');
      }

      switch (request.params.name) {
        case 'github_list_prs': {
          const args = ListPRsRequestSchema.parse(request.params.arguments);
          const response = await octokit.pulls.list({
            owner: args.owner,
            repo: args.repo,
            state: args.state,
            base: args.base,
            sort: args.sort,
            direction: args.direction,
            per_page: args.per_page,
            page: args.page,
          });

          const parsed = ListPRsResponseSchema.parse(response.data);
          return {
            content: [{ type: 'text', text: JSON.stringify(parsed, null, 2) }],
          };
        }

        case 'github_get_pr': {
          const args = GetPRRequestSchema.parse(request.params.arguments);

          // Get PR details
          const prResponse = await octokit.pulls.get({
            owner: args.owner,
            repo: args.repo,
            pull_number: args.pull_number,
          });

          // Get files changed in the PR
          const filesResponse = await octokit.pulls.listFiles({
            owner: args.owner,
            repo: args.repo,
            pull_number: args.pull_number,
            per_page: 100,
          });

          const prData = {
            ...prResponse.data,
            files: filesResponse.data,
          };

          const parsed = PRDetailSchema.parse(prData);
          return {
            content: [{ type: 'text', text: JSON.stringify(parsed, null, 2) }],
          };
        }

        case 'github_list_commits': {
          const args = ListCommitsRequestSchema.parse(request.params.arguments);
          const response = await octokit.repos.listCommits({
            owner: args.owner,
            repo: args.repo,
            sha: args.sha,
            since: args.since,
            until: args.until,
            per_page: args.per_page,
            page: args.page,
          });

          const parsed = ListCommitsResponseSchema.parse(response.data);
          return {
            content: [{ type: 'text', text: JSON.stringify(parsed, null, 2) }],
          };
        }

        case 'github_get_commit': {
          const args = GetCommitRequestSchema.parse(request.params.arguments);
          const response = await octokit.repos.getCommit({
            owner: args.owner,
            repo: args.repo,
            ref: args.ref,
          });

          const parsed = CommitDetailSchema.parse(response.data);
          return {
            content: [{ type: 'text', text: JSON.stringify(parsed, null, 2) }],
          };
        }

        case 'github_compare_commits': {
          const args = CompareCommitsRequestSchema.parse(
            request.params.arguments
          );
          const response = await octokit.repos.compareCommits({
            owner: args.owner,
            repo: args.repo,
            base: args.base,
            head: args.head,
            per_page: args.per_page,
            page: args.page,
          });

          const parsed = CompareResponseSchema.parse(response.data);
          return {
            content: [{ type: 'text', text: JSON.stringify(parsed, null, 2) }],
          };
        }

        default:
          throw new Error(`Unknown tool: ${request.params.name}`);
      }
    } catch (error) {
      logger.error('[handler]', 'Error handling request:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error occurred';
      throw new Error(errorMessage);
    }
  });

  return server;
}

async function runStdioServer() {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.log('[server]', 'GitHub MCP Server running on stdio');
}

async function main() {
  await runStdioServer();
}

main().catch((error) => {
  logger.error('[main]', 'Fatal error:', error);
  process.exit(1);
});
