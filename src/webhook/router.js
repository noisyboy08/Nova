const VALID_ACTIONS = new Set(['opened', 'synchronize', 'reopened', 'closed']);

export function routeEvent(eventName, payload) {
  if (eventName === 'ping') return { type: 'ping' };

  if (eventName === 'installation') {
    return {
      type: 'installation',
      action: payload.action,
      installation: payload.installation,
      repositories: payload.repositories || [],
    };
  }

  if (eventName === 'installation_repositories') {
    return {
      type: 'installation_repositories',
      action: payload.action,
      installation: payload.installation,
      added: payload.repositories_added || [],
      removed: payload.repositories_removed || [],
    };
  }

  if (eventName === 'pull_request') {
    const action = payload.action;
    if (!VALID_ACTIONS.has(action)) return { type: 'ignored', reason: `action:${action}` };

    const pr = payload.pull_request || {};
    const prData = {
      action,
      merged: !!pr.merged,
      repo: payload.repository?.full_name,
      prNumber: pr.number,
      prTitle: pr.title || '',
      prBody: pr.body || '',
      author: pr.user?.login || 'unknown',
      branch: pr.head?.ref || '',
      baseBranch: pr.base?.ref || '',
      diffUrl: pr.diff_url,
      htmlUrl: pr.html_url,
      additions: pr.additions || 0,
      deletions: pr.deletions || 0,
      changedFiles: pr.changed_files || 0,
      createdAt: pr.created_at,
      updatedAt: pr.updated_at,
      installationId: payload.installation?.id || null,
    };

    if (action === 'closed') {
      return { type: pr.merged ? 'pr_merged' : 'pr_closed', prData };
    }
    return { type: 'pr_review', prData };
  }

  return { type: 'ignored', reason: `event:${eventName}` };
}

export default routeEvent;
