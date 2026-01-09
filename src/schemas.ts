import { z } from 'zod';

//
// Request schemas
//

export const ListPRsRequestSchema = z.object({
  owner: z.string().describe('Repository owner (organization or username)'),
  repo: z.string().describe('Repository name'),
  state: z
    .enum(['open', 'closed', 'all'])
    .optional()
    .default('all')
    .describe('Filter by PR state'),
  base: z
    .string()
    .optional()
    .describe('Filter by base branch (e.g., "main")'),
  sort: z
    .enum(['created', 'updated', 'popularity', 'long-running'])
    .optional()
    .default('updated')
    .describe('Sort by field'),
  direction: z
    .enum(['asc', 'desc'])
    .optional()
    .default('desc')
    .describe('Sort direction'),
  per_page: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .default(30)
    .describe('Results per page (max 100)'),
  page: z.number().int().min(1).optional().default(1).describe('Page number'),
});

export const GetPRRequestSchema = z.object({
  owner: z.string().describe('Repository owner (organization or username)'),
  repo: z.string().describe('Repository name'),
  pull_number: z.number().int().describe('Pull request number'),
});

export const ListCommitsRequestSchema = z.object({
  owner: z.string().describe('Repository owner (organization or username)'),
  repo: z.string().describe('Repository name'),
  sha: z
    .string()
    .optional()
    .describe('Branch name, tag, or commit SHA to list commits from'),
  since: z
    .string()
    .optional()
    .describe('Only commits after this date (ISO 8601 format)'),
  until: z
    .string()
    .optional()
    .describe('Only commits before this date (ISO 8601 format)'),
  per_page: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .default(30)
    .describe('Results per page (max 100)'),
  page: z.number().int().min(1).optional().default(1).describe('Page number'),
});

export const GetCommitRequestSchema = z.object({
  owner: z.string().describe('Repository owner (organization or username)'),
  repo: z.string().describe('Repository name'),
  ref: z.string().describe('Commit SHA, branch name, or tag name'),
});

export const CompareCommitsRequestSchema = z.object({
  owner: z.string().describe('Repository owner (organization or username)'),
  repo: z.string().describe('Repository name'),
  base: z.string().describe('Base ref (branch, tag, or SHA)'),
  head: z.string().describe('Head ref (branch, tag, or SHA)'),
  per_page: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .default(30)
    .describe('Results per page (max 100)'),
  page: z.number().int().min(1).optional().default(1).describe('Page number'),
});

//
// Response schemas (for filtering API responses)
//

const UserSchema = z
  .object({
    login: z.string(),
    id: z.number(),
    avatar_url: z.string().optional(),
    html_url: z.string().optional(),
  })
  .strip();

const LabelSchema = z
  .object({
    id: z.number().optional(),
    name: z.string(),
    color: z.string().optional(),
    description: z.string().nullable().optional(),
  })
  .strip();

const BranchRefSchema = z
  .object({
    ref: z.string(),
    sha: z.string(),
    label: z.string().optional(),
  })
  .strip();

export const PRSummarySchema = z
  .object({
    number: z.number(),
    title: z.string(),
    state: z.string(),
    user: UserSchema.nullable(),
    created_at: z.string(),
    updated_at: z.string(),
    merged_at: z.string().nullable(),
    closed_at: z.string().nullable(),
    html_url: z.string(),
    labels: z.array(LabelSchema).optional(),
    head: BranchRefSchema,
    base: BranchRefSchema,
  })
  .strip();

export const ListPRsResponseSchema = z.array(PRSummarySchema);

const FileChangeSchema = z
  .object({
    filename: z.string(),
    status: z.string(),
    additions: z.number(),
    deletions: z.number(),
    changes: z.number(),
    patch: z.string().optional(),
  })
  .strip();

export const PRDetailSchema = z
  .object({
    number: z.number(),
    title: z.string(),
    body: z.string().nullable(),
    state: z.string(),
    user: UserSchema.nullable(),
    created_at: z.string(),
    updated_at: z.string(),
    merged_at: z.string().nullable(),
    closed_at: z.string().nullable(),
    merge_commit_sha: z.string().nullable(),
    html_url: z.string(),
    labels: z.array(LabelSchema).optional(),
    head: BranchRefSchema,
    base: BranchRefSchema,
    commits: z.number().optional(),
    additions: z.number().optional(),
    deletions: z.number().optional(),
    changed_files: z.number().optional(),
    files: z.array(FileChangeSchema).optional(),
  })
  .strip();

const CommitAuthorSchema = z
  .object({
    name: z.string().optional(),
    email: z.string().optional(),
    date: z.string().optional(),
  })
  .strip();

const CommitInfoSchema = z
  .object({
    message: z.string(),
    author: CommitAuthorSchema.nullable().optional(),
    committer: CommitAuthorSchema.nullable().optional(),
  })
  .strip();

export const CommitSummarySchema = z
  .object({
    sha: z.string(),
    commit: CommitInfoSchema,
    author: UserSchema.nullable().optional(),
    committer: UserSchema.nullable().optional(),
    html_url: z.string(),
  })
  .strip();

export const ListCommitsResponseSchema = z.array(CommitSummarySchema);

export const CommitDetailSchema = z
  .object({
    sha: z.string(),
    commit: CommitInfoSchema,
    author: UserSchema.nullable().optional(),
    committer: UserSchema.nullable().optional(),
    html_url: z.string(),
    stats: z
      .object({
        additions: z.number(),
        deletions: z.number(),
        total: z.number(),
      })
      .optional(),
    files: z.array(FileChangeSchema).optional(),
  })
  .strip();

export const CompareResponseSchema = z
  .object({
    status: z.string(),
    ahead_by: z.number(),
    behind_by: z.number(),
    total_commits: z.number(),
    commits: z.array(CommitSummarySchema),
    files: z.array(FileChangeSchema).optional(),
    base_commit: CommitSummarySchema.optional(),
    merge_base_commit: CommitSummarySchema.optional(),
    html_url: z.string(),
  })
  .strip();
