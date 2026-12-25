#!/usr/bin/env node
/**
 * Synchronizes GitHub issue status labels and GitHub Project #3 board columns
 * across the mono-magic lifecycle:
 *   Backlog -> Todo -> In progress -> In review -> Done
 *
 * Also auto-replenishes the Todo queue from Backlog whenever Todo becomes empty.
 */

import { pathToFileURL } from 'node:url';

const LINKED_ISSUE_RE =
  /\b(?:closes|closed|close|fixes|fixed|fix|resolves|resolved|resolve|part of|refs)\s+#(\d{1,7})\b/gi;

const STATUS_LABELS = Object.freeze({
  TODO: 'status:todo',
  IN_PROGRESS: 'status:in-progress',
  IN_REVIEW: 'status:in-review',
});

const STATUS_NAMES = Object.freeze({
  BACKLOG: 'Backlog',
  TODO: 'Todo',
  IN_PROGRESS: 'In progress',
  IN_REVIEW: 'In review',
  DONE: 'Done',
});

const PRIORITY_RANK = Object.freeze({
  P0: 0,
  P1: 1,
  P2: 2,
});

/**
 * Extracts unique positive issue numbers referenced by linking keywords in a PR body.
 *
 * @param {string | null | undefined} text - Pull request title or body text.
 * @returns {number[]} Sorted, deduplicated list of referenced issue numbers.
 */
export function extractLinkedIssueNumbers(text) {
  if (typeof text !== 'string' || text.length === 0) {
    return [];
  }
  const found = new Set();
  LINKED_ISSUE_RE.lastIndex = 0;
  let match = LINKED_ISSUE_RE.exec(text);
  while (match !== null) {
    const num = Number.parseInt(match[1], 10);
    if (Number.isInteger(num) && num > 0) {
      found.add(num);
    }
    match = LINKED_ISSUE_RE.exec(text);
  }
  return [...found].sort((a, b) => a - b);
}

/**
 * Computes the canonical Project #3 status name for an issue based on its state and labels.
 *
 * @param {{ state: string, labels: string[] }} issue - Issue state and label names.
 * @returns {'Backlog' | 'Todo' | 'In progress' | 'In review' | 'Done'} Target status name.
 */
export function resolveDesiredStatus(issue) {
  if (issue.state === 'closed') {
    return STATUS_NAMES.DONE;
  }
  const labels = new Set(issue.labels);
  if (labels.has(STATUS_LABELS.IN_REVIEW)) {
    return STATUS_NAMES.IN_REVIEW;
  }
  if (labels.has(STATUS_LABELS.IN_PROGRESS)) {
    return STATUS_NAMES.IN_PROGRESS;
  }
  if (labels.has(STATUS_LABELS.TODO)) {
    return STATUS_NAMES.TODO;
  }
  return STATUS_NAMES.BACKLOG;
}

/**
 * Resolves the Project v2 single-select option ID for a target status name.
 * Falls back to `Backlog` if `Todo` has not yet been added as a column in Project #3.
 *
 * @param {Array<{ id: string, name: string }>} options - Status field options from Project v2.
 * @param {string} targetStatus - Desired status name.
 * @returns {{ id: string, name: string } | null} Matching option, or null if none matches.
 */
export function resolveStatusOption(options, targetStatus) {
  const byLower = new Map(options.map((opt) => [opt.name.trim().toLowerCase(), opt]));
  const exact = byLower.get(targetStatus.trim().toLowerCase());
  if (exact) {
    return exact;
  }
  if (targetStatus === STATUS_NAMES.TODO) {
    return byLower.get('to do') ?? byLower.get('backlog') ?? null;
  }
  return null;
}

/**
 * Returns the numeric priority rank for an issue (`P0` = 0, `P1` = 1, `P2` = 2, unprioritized = 3).
 *
 * @param {string[]} labels - Label names on the issue.
 * @returns {number} Sort key (lower = higher priority).
 */
export function getPriorityRank(labels) {
  let best = 3;
  for (const label of labels) {
    if (Object.hasOwn(PRIORITY_RANK, label)) {
      best = Math.min(best, PRIORITY_RANK[label]);
    }
  }
  return best;
}

/**
 * Selects the highest-priority actionable Backlog issues to promote into Todo
 * when the Todo queue is empty.
 *
 * @param {Array<{ number: number, state: string, labels: string[] }>} issues - Repository issues.
 * @param {number} [replenishCount=3] - Number of Backlog issues to promote when Todo is empty.
 * @returns {Array<{ number: number, state: string, labels: string[] }>} Issues to promote to Todo.
 */
export function selectBacklogIssuesForTodo(issues, replenishCount = 3) {
  const openIssues = issues.filter((issue) => issue.state === 'open');
  const todoCount = openIssues.filter((issue) => issue.labels.includes(STATUS_LABELS.TODO)).length;
  if (todoCount > 0) {
    return [];
  }

  const candidates = openIssues.filter((issue) => {
    const labels = new Set(issue.labels);
    if (labels.has('epic')) {
      return false;
    }
    if (!labels.has('actionable')) {
      return false;
    }
    if (
      labels.has(STATUS_LABELS.TODO) ||
      labels.has(STATUS_LABELS.IN_PROGRESS) ||
      labels.has(STATUS_LABELS.IN_REVIEW)
    ) {
      return false;
    }
    return true;
  });

  candidates.sort((a, b) => {
    const prioDiff = getPriorityRank(a.labels) - getPriorityRank(b.labels);
    if (prioDiff !== 0) {
      return prioDiff;
    }
    return a.number - b.number;
  });

  return candidates.slice(0, Math.max(0, replenishCount));
}

/**
 * Performs an authenticated GitHub REST API request.
 *
 * @param {string} token - GitHub API token.
 * @param {string} path - API path starting with `/`.
 * @param {RequestInit} [init] - Optional fetch options.
 * @returns {Promise<unknown>} Parsed JSON response (or null for 204).
 */
async function githubRest(token, path, init = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
  if (response.status === 204) {
    return null;
  }
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`GitHub REST ${init.method ?? 'GET'} ${path} failed (${response.status}): ${text}`);
  }
  return text ? JSON.parse(text) : null;
}

/**
 * Performs an authenticated GitHub GraphQL API request.
 *
 * @param {string} token - GitHub API token with project permissions.
 * @param {string} query - GraphQL query or mutation string.
 * @param {Record<string, unknown>} [variables] - Query variables.
 * @returns {Promise<Record<string, unknown>>} GraphQL `data` payload.
 */
async function githubGraphql(token, query, variables = {}) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });
  const payload = await response.json();
  if (!response.ok || (Array.isArray(payload.errors) && payload.errors.length > 0)) {
    throw new Error(`GitHub GraphQL error: ${JSON.stringify(payload.errors ?? payload)}`);
  }
  return payload.data;
}

/**
 * Updates the status labels on a GitHub issue so at most one `status:*` label is active.
 *
 * @param {string} token - GitHub token with `issues: write`.
 * @param {string} owner - Repository owner.
 * @param {string} repo - Repository name.
 * @param {number} issueNumber - Issue number.
 * @param {string | null} targetLabel - Status label to set (`null` removes all status labels).
 */
async function setExclusiveStatusLabel(token, owner, repo, issueNumber, targetLabel) {
  const issue = await githubRest(token, `/repos/${owner}/${repo}/issues/${issueNumber}`);
  const currentLabels = (issue.labels ?? []).map((l) => (typeof l === 'string' ? l : l.name));
  const managed = new Set(Object.values(STATUS_LABELS));
  const nextLabels = currentLabels.filter((l) => !managed.has(l));
  if (targetLabel) {
    nextLabels.push(targetLabel);
  }
  const same =
    currentLabels.length === nextLabels.length &&
    currentLabels.every((l) => nextLabels.includes(l));
  if (!same) {
    await githubRest(token, `/repos/${owner}/${repo}/issues/${issueNumber}`, {
      method: 'PATCH',
      body: JSON.stringify({ labels: nextLabels }),
    });
    console.log(`[labels] #${issueNumber} -> ${targetLabel ?? '(cleared)'}`);
  }
}

/**
 * Loads Project v2 metadata (project ID, Status field ID/options, and existing item map).
 *
 * @param {string} projectToken - Token with Projects v2 write access.
 * @param {string} owner - Repository owner.
 * @param {string} repo - Repository name.
 * @param {number} projectNumber - Project number (e.g. 3).
 * @returns {Promise<{ projectId: string, statusFieldId: string, statusOptions: Array<{id: string, name: string}>, itemsByIssueNumber: Map<number, { itemId: string, statusName: string | null }> }>}
 */
async function loadProjectState(projectToken, owner, repo, projectNumber) {
  const query = `
    query($owner: String!, $repo: String!, $cursor: String) {
      repository(owner: $owner, name: $repo) {
        projectsV2(first: 10) {
          nodes {
            id
            number
            fields(first: 30) {
              nodes {
                ... on ProjectV2SingleSelectField {
                  id
                  name
                  options { id name }
                }
              }
            }
            items(first: 100, after: $cursor) {
              pageInfo { hasNextPage endCursor }
              nodes {
                id
                content {
                  ... on Issue { number }
                }
                fieldValues(first: 15) {
                  nodes {
                    ... on ProjectV2ItemFieldSingleSelectValue {
                      name
                      field { ... on ProjectV2SingleSelectField { name } }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  let cursor = null;
  let projectId = null;
  let statusFieldId = null;
  let statusOptions = [];
  const itemsByIssueNumber = new Map();

  for (let page = 0; page < 10; page += 1) {
    const data = await githubGraphql(projectToken, query, { owner, repo, cursor });
    const projects = data.repository?.projectsV2?.nodes ?? [];
    const project = projects.find((p) => p.number === projectNumber);
    if (!project) {
      throw new Error(`Project #${projectNumber} is not linked to ${owner}/${repo}`);
    }
    if (!projectId) {
      projectId = project.id;
      const statusField = (project.fields?.nodes ?? []).find((f) => f.name === 'Status');
      if (!statusField) {
        throw new Error(`Project #${projectNumber} has no Status field`);
      }
      statusFieldId = statusField.id;
      statusOptions = statusField.options ?? [];
    }
    for (const node of project.items?.nodes ?? []) {
      const num = node.content?.number;
      if (!num) continue;
      const statusVal = (node.fieldValues?.nodes ?? []).find((v) => v.field?.name === 'Status');
      itemsByIssueNumber.set(num, {
        itemId: node.id,
        statusName: statusVal?.name ?? null,
      });
    }
    if (!project.items?.pageInfo?.hasNextPage) {
      break;
    }
    cursor = project.items.pageInfo.endCursor;
  }

  return { projectId, statusFieldId, statusOptions, itemsByIssueNumber };
}

/**
 * Ensures an issue is on Project #3 and updates its Status column if needed.
 *
 * @param {string} projectToken - Token with Projects v2 write access.
 * @param {Awaited<ReturnType<typeof loadProjectState>>} projectState - Loaded project state.
 * @param {{ number: number, nodeId: string }} issueRef - Issue number and GraphQL node ID.
 * @param {string} targetStatus - Target status column name.
 */
async function syncIssueOnProject(projectToken, projectState, issueRef, targetStatus) {
  const option = resolveStatusOption(projectState.statusOptions, targetStatus);
  if (!option) {
    console.warn(`[project] No matching Status option for "${targetStatus}" on #${issueRef.number}`);
    return;
  }

  let entry = projectState.itemsByIssueNumber.get(issueRef.number);
  if (!entry) {
    const added = await githubGraphql(
      projectToken,
      `mutation($projectId: ID!, $contentId: ID!) {
        addProjectV2ItemById(input: { projectId: $projectId, contentId: $contentId }) {
          item { id }
        }
      }`,
      { projectId: projectState.projectId, contentId: issueRef.nodeId }
    );
    entry = { itemId: added.addProjectV2ItemById.item.id, statusName: null };
    projectState.itemsByIssueNumber.set(issueRef.number, entry);
    console.log(`[project] Added #${issueRef.number} to Project #3`);
  }

  if (entry.statusName === option.name) {
    return;
  }

  await githubGraphql(
    projectToken,
    `mutation($projectId: ID!, $itemId: ID!, $fieldId: ID!, $optionId: String!) {
      updateProjectV2ItemFieldValue(input: {
        projectId: $projectId,
        itemId: $itemId,
        fieldId: $fieldId,
        value: { singleSelectOptionId: $optionId }
      }) {
        projectV2Item { id }
      }
    }`,
    {
      projectId: projectState.projectId,
      itemId: entry.itemId,
      fieldId: projectState.statusFieldId,
      optionId: option.id,
    }
  );
  entry.statusName = option.name;
  console.log(`[project] #${issueRef.number} -> ${option.name}`);
}

/**
 * Lists all non-PR issues in the repository (up to 300).
 *
 * @param {string} token - GitHub API token.
 * @param {string} owner - Repository owner.
 * @param {string} repo - Repository name.
 * @returns {Promise<Array<{ number: number, nodeId: string, state: string, labels: string[] }>>}
 */
async function listRepoIssues(token, owner, repo) {
  const results = [];
  for (let page = 1; page <= 3; page += 1) {
    const batch = await githubRest(
      token,
      `/repos/${owner}/${repo}/issues?state=all&per_page=100&page=${page}`
    );
    if (!Array.isArray(batch) || batch.length === 0) {
      break;
    }
    for (const item of batch) {
      if (item.pull_request) continue;
      results.push({
        number: item.number,
        nodeId: item.node_id,
        state: item.state,
        labels: (item.labels ?? []).map((l) => (typeof l === 'string' ? l : l.name)),
      });
    }
    if (batch.length < 100) {
      break;
    }
  }
  return results;
}

/**
 * Main entrypoint for GitHub Actions `project-board-sync.yml`.
 */
export async function runSync() {
  const repoFull = process.env.GITHUB_REPOSITORY ?? '';
  const [owner, repo] = repoFull.split('/');
  if (!owner || !repo) {
    throw new Error('GITHUB_REPOSITORY must be set as owner/repo');
  }

  const githubToken = process.env.GITHUB_TOKEN;
  if (!githubToken) {
    throw new Error('GITHUB_TOKEN is required');
  }

  const projectToken = process.env.PROJECT_SYNC_TOKEN || '';
  const projectNumber = Number.parseInt(process.env.PROJECT_NUMBER ?? '3', 10);
  const replenishCount = Number.parseInt(process.env.TODO_REPLENISH_COUNT ?? '3', 10);
  const eventName = process.env.GITHUB_EVENT_NAME ?? 'workflow_dispatch';
  const eventPath = process.env.GITHUB_EVENT_PATH;
  const fs = await import('node:fs');
  const event = eventPath && fs.existsSync(eventPath) ? JSON.parse(fs.readFileSync(eventPath, 'utf8')) : {};

  // Step 1: Update issue labels based on PR / issue lifecycle event
  const touchedNumbers = new Set();

  if (eventName === 'pull_request' || eventName === 'pull_request_target') {
    const pr = event.pull_request;
    const action = event.action;
    if (pr && !pr.draft) {
      const linked = extractLinkedIssueNumbers(`${pr.title ?? ''}\n${pr.body ?? ''}`);
      for (const issueNum of linked) {
        touchedNumbers.add(issueNum);
        if (action === 'opened' || action === 'ready_for_review' || action === 'reopened') {
          await setExclusiveStatusLabel(githubToken, owner, repo, issueNum, STATUS_LABELS.IN_REVIEW);
        } else if (action === 'closed' && pr.merged) {
          if (pr.base?.ref === 'main') {
            await setExclusiveStatusLabel(githubToken, owner, repo, issueNum, null);
          } else {
            await setExclusiveStatusLabel(githubToken, owner, repo, issueNum, STATUS_LABELS.IN_REVIEW);
          }
        }
      }
    }
  } else if (eventName === 'issues' && event.issue) {
    const issueNum = event.issue.number;
    touchedNumbers.add(issueNum);
    if (event.action === 'closed') {
      await setExclusiveStatusLabel(githubToken, owner, repo, issueNum, null);
    } else if (event.action === 'labeled') {
      const added = event.label?.name;
      if (added === STATUS_LABELS.IN_PROGRESS || added === STATUS_LABELS.IN_REVIEW || added === STATUS_LABELS.TODO) {
        await setExclusiveStatusLabel(githubToken, owner, repo, issueNum, added);
      }
    }
  }

  // Step 2: Check if Todo is empty and auto-replenish from Backlog
  const allIssues = await listRepoIssues(githubToken, owner, repo);
  const toPromote = selectBacklogIssuesForTodo(allIssues, replenishCount);
  for (const issue of toPromote) {
    await setExclusiveStatusLabel(githubToken, owner, repo, issue.number, STATUS_LABELS.TODO);
    issue.labels = [...issue.labels, STATUS_LABELS.TODO];
    touchedNumbers.add(issue.number);
    console.log(`[replenish] Promoted #${issue.number} from Backlog -> Todo`);
  }

  // Step 3: Sync Project #3 board columns (requires PROJECT_SYNC_TOKEN with `project` scope)
  if (!projectToken) {
    console.warn(
      '[project] PROJECT_SYNC_TOKEN secret is not configured; skipped Project #3 board column updates (issue labels were still synced).'
    );
    return;
  }

  const projectState = await loadProjectState(projectToken, owner, repo, projectNumber);
  const issuesToSync =
    eventName === 'workflow_dispatch'
      ? allIssues
      : allIssues.filter((i) => touchedNumbers.has(i.number));

  for (const issue of issuesToSync) {
    const targetStatus = resolveDesiredStatus(issue);
    await syncIssueOnProject(projectToken, projectState, issue, targetStatus);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runSync().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
