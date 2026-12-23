import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractLinkedIssueNumbers,
  getPriorityRank,
  resolveDesiredStatus,
  resolveStatusOption,
  selectBacklogIssuesForTodo,
} from './sync-project-board.mjs';

describe('extractLinkedIssueNumbers', () => {
  it('extracts deduplicated, sorted issue numbers from linking keywords', () => {
    const body = `
      Closes #315, fixes #49
      Part of #87 and resolves #49.
      Refs #114
    `;
    assert.deepEqual(extractLinkedIssueNumbers(body), [49, 87, 114, 315]);
  });

  it('returns empty array for null, undefined, or non-matching text', () => {
    assert.deepEqual(extractLinkedIssueNumbers(null), []);
    assert.deepEqual(extractLinkedIssueNumbers('Just mentions #123 without keyword'), []);
  });
});

describe('resolveDesiredStatus', () => {
  it('maps issue state and status labels to Project #3 columns', () => {
    assert.equal(resolveDesiredStatus({ state: 'closed', labels: ['status:in-review'] }), 'Done');
    assert.equal(resolveDesiredStatus({ state: 'open', labels: ['status:in-review'] }), 'In review');
    assert.equal(resolveDesiredStatus({ state: 'open', labels: ['status:in-progress'] }), 'In progress');
    assert.equal(resolveDesiredStatus({ state: 'open', labels: ['status:todo'] }), 'Todo');
    assert.equal(resolveDesiredStatus({ state: 'open', labels: ['actionable', 'P0'] }), 'Backlog');
  });
});

describe('resolveStatusOption', () => {
  const options = [
    { id: '1', name: 'Backlog' },
    { id: '2', name: 'In progress' },
    { id: '3', name: 'In review' },
    { id: '4', name: 'Done' },
  ];

  it('falls back to Backlog when Todo column does not exist yet', () => {
    assert.deepEqual(resolveStatusOption(options, 'Todo'), { id: '1', name: 'Backlog' });
  });

  it('matches Todo or To Do when present', () => {
    const withTodo = [...options, { id: '5', name: 'Todo' }];
    assert.deepEqual(resolveStatusOption(withTodo, 'Todo'), { id: '5', name: 'Todo' });
    const withSpace = [...options, { id: '6', name: 'To Do' }];
    assert.deepEqual(resolveStatusOption(withSpace, 'Todo'), { id: '6', name: 'To Do' });
  });
});

describe('selectBacklogIssuesForTodo', () => {
  it('does nothing when Todo already has at least one open issue', () => {
    const issues = [
      { number: 1, state: 'open', labels: ['actionable', 'P0', 'status:todo'] },
      { number: 2, state: 'open', labels: ['actionable', 'P0'] },
    ];
    assert.deepEqual(selectBacklogIssuesForTodo(issues, 3), []);
  });

  it('promotes highest-priority actionable non-epic Backlog issues when Todo is empty', () => {
    const issues = [
      { number: 10, state: 'open', labels: ['epic', 'P0', 'actionable'] },
      { number: 11, state: 'open', labels: ['actionable', 'P2'] },
      { number: 12, state: 'open', labels: ['actionable', 'P0', 'status:in-progress'] },
      { number: 13, state: 'open', labels: ['actionable', 'P1'] },
      { number: 14, state: 'open', labels: ['actionable', 'P0'] },
      { number: 15, state: 'closed', labels: ['actionable', 'P0'] },
      { number: 16, state: 'open', labels: ['P0'] }, // not actionable
      { number: 17, state: 'open', labels: ['actionable', 'P1'] },
    ];
    const promoted = selectBacklogIssuesForTodo(issues, 3);
    assert.deepEqual(
      promoted.map((i) => i.number),
      [14, 13, 17]
    );
  });

  it('orders priorities correctly', () => {
    assert.equal(getPriorityRank(['P0']), 0);
    assert.equal(getPriorityRank(['P1']), 1);
    assert.equal(getPriorityRank(['P2']), 2);
    assert.equal(getPriorityRank(['enhancement']), 3);
  });
});
