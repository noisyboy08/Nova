import { ghFetch } from './index.js';

const EVENT_MAP = {
  APPROVED: 'APPROVE',
  NEEDS_CHANGES: 'REQUEST_CHANGES',
  FYI_ONLY: 'COMMENT',
  COMMENT: 'COMMENT',
};

export async function postReview(repo, prNumber, body, verdict = 'COMMENT', comments = []) {
  const event = EVENT_MAP[verdict] || 'COMMENT';
  const payload = { body, event };
  if (Array.isArray(comments) && comments.length) {
    payload.comments = comments.map((c) => ({
      path: c.path,
      body: c.body,
      ...(c.line ? { line: c.line } : {}),
      ...(c.start_line ? { start_line: c.start_line } : {}),
      ...(c.side ? { side: c.side } : { side: 'RIGHT' }),
    }));
  }
  return ghFetch(`/repos/${repo}/pulls/${prNumber}/reviews`, {
    method: 'POST',
    body: payload,
  });
}

export async function postIssueComment(repo, issueNumber, body) {
  return ghFetch(`/repos/${repo}/issues/${issueNumber}/comments`, {
    method: 'POST',
    body: { body },
  });
}

export default postReview;
