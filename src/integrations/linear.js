import config from '../config.js';
import logger from '../utils/logger.js';

const log = logger.child('linear');

export async function fetchLinearIssue(identifier) {
  if (!config.integrations.linear.apiKey) return null;
  try {
    const query = `query($id: String!) { issue(id: $id) { id identifier title description state { name } } }`;
    const res = await fetch('https://api.linear.app/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: config.integrations.linear.apiKey,
      },
      body: JSON.stringify({ query, variables: { id: identifier } }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data?.issue || null;
  } catch (err) {
    log.warn(`linear fetch failed: ${err.message}`);
    return null;
  }
}

export default { fetchLinearIssue };
