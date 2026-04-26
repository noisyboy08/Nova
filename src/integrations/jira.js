import config from '../config.js';
import logger from '../utils/logger.js';

const log = logger.child('jira');

export function extractTicket(branchOrTitle = '') {
  const m = branchOrTitle.match(/([A-Z][A-Z0-9]+-\d+)/);
  return m ? m[1] : null;
}

export async function fetchJiraTicket(ticketKey) {
  if (!config.features.jiraLinker) return null;
  const { baseUrl, email, apiToken } = config.integrations.jira;
  if (!baseUrl || !email || !apiToken) return null;
  try {
    const auth = Buffer.from(`${email}:${apiToken}`).toString('base64');
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/rest/api/3/issue/${ticketKey}`, {
      headers: { Authorization: `Basic ${auth}`, Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      key: data.key,
      title: data.fields?.summary,
      status: data.fields?.status?.name,
      type: data.fields?.issuetype?.name,
      description: typeof data.fields?.description === 'string' ? data.fields.description : '',
    };
  } catch (err) {
    log.warn(`jira fetch failed: ${err.message}`);
    return null;
  }
}

export default { extractTicket, fetchJiraTicket };
