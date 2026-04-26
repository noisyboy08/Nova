const COLOR = {
  low: '#10b981',
  medium: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};

const VERDICT_EMOJI = {
  APPROVED: ':white_check_mark:',
  NEEDS_CHANGES: ':warning:',
  FYI_ONLY: ':speech_balloon:',
};

export function buildSlackBlocks({ prData, analysis }) {
  const { risk, verdict, review } = analysis;
  const summary = (review.summary || '').slice(0, 280);

  return {
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: `ClawReview: ${prData.prTitle.slice(0, 120)}` },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Repo:*\n${prData.repo}` },
          { type: 'mrkdwn', text: `*Author:*\n<@${prData.author}>` },
          { type: 'mrkdwn', text: `*Risk:*\n${risk.score}/100 (${risk.level})` },
          { type: 'mrkdwn', text: `*Verdict:*\n${VERDICT_EMOJI[verdict] || ''} ${verdict}` },
        ],
      },
      { type: 'section', text: { type: 'mrkdwn', text: `*Summary:* ${summary}` } },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: { type: 'plain_text', text: 'Open PR' },
            url: prData.htmlUrl,
            style: verdict === 'NEEDS_CHANGES' ? 'danger' : 'primary',
          },
        ],
      },
      { type: 'context', elements: [{ type: 'mrkdwn', text: `_ClawReview · ${new Date().toISOString()}_` }] },
    ],
    attachments: [{ color: COLOR[risk.level] || '#6366f1' }],
  };
}

export function buildTelegramMessage({ prData, analysis }) {
  const { risk, verdict, review } = analysis;
  return [
    `🤖 *ClawReview*`,
    `📦 *${escapeMd(prData.repo)}* — PR #${prData.prNumber}`,
    `👤 @${escapeMd(prData.author)}`,
    `🎯 Risk: *${risk.score}/100* (${risk.level})`,
    `🧭 Verdict: *${verdict}*`,
    ``,
    `_${escapeMd((review.summary || '').slice(0, 400))}_`,
    ``,
    `[Open PR](${prData.htmlUrl})`,
  ].join('\n');
}

export function buildDiscordEmbed({ prData, analysis }) {
  const { risk, verdict, review } = analysis;
  const colorHex = (COLOR[risk.level] || '#6366f1').replace('#', '');
  return {
    embeds: [
      {
        title: `ClawReview — ${prData.prTitle.slice(0, 240)}`,
        url: prData.htmlUrl,
        color: parseInt(colorHex, 16),
        fields: [
          { name: 'Repo', value: prData.repo, inline: true },
          { name: 'Author', value: prData.author, inline: true },
          { name: 'Risk', value: `${risk.score}/100 (${risk.level})`, inline: true },
          { name: 'Verdict', value: verdict, inline: true },
          { name: 'Summary', value: (review.summary || '').slice(0, 800) || '-' },
        ],
        footer: { text: `ClawReview · ${new Date().toISOString()}` },
      },
    ],
  };
}

function escapeMd(str = '') {
  return String(str).replace(/([_*\[\]()~`>#+\-=|{}.!])/g, '\\$1');
}

export default { buildSlackBlocks, buildTelegramMessage, buildDiscordEmbed };
