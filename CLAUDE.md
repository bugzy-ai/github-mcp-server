# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Model Context Protocol (MCP) server that provides AI assistants with standardized access to GitHub APIs for retrieving PR and commit information. It's designed to help understand what changed in a codebase, making it useful for investigating test failures or regressions.

## Development Commands

### Building and Running
- `npm run build` - Compile TypeScript to JavaScript in `/dist`
- `npm run dev` - Start server in development mode with hot reloading
- `npm start` - Run the production build

### Code Quality
- `npm run lint` - Run both ESLint and Prettier checks
- `npm run fix` - Auto-fix all linting issues

## Architecture

### Core Structure
The server follows a schema-driven design pattern:

1. **Request/Response Schemas** (`src/schemas.ts`):
   - All GitHub API interactions are validated with Zod schemas
   - Request schemas define input parameters
   - Response schemas filter API responses to only necessary fields

2. **Main Server** (`src/index.ts`):
   - Stdio-only transport for CLI integration
   - Tool registration and request handling
   - Uses Octokit for GitHub API calls

### Available Tools

**5 GitHub tools:**
- `github_list_prs` - List pull requests with filters (state, base branch, sorting)
- `github_get_pr` - Get PR details including files changed and commits
- `github_list_commits` - List commits on a branch with date range filters
- `github_get_commit` - Get commit details with file changes
- `github_compare_commits` - Compare two refs to see what changed

### Environment Requirements
Must set in environment or `.env` file:
- `GITHUB_TOKEN`: Personal access token or OAuth token with `repo` scope

## Common Tasks

### Adding a New GitHub Tool
1. Define request/response schemas in `src/schemas.ts`
2. Add tool registration in `src/index.ts` server setup
3. Implement handler following existing pattern: validate → API call → parse → return

### Known API Limitations
1. **Rate limiting** - GitHub API has rate limits; Octokit handles this automatically
2. **Pagination** - Large result sets are paginated (max 100 per page)
3. **Private repos** - Token needs `repo` scope for private repository access
