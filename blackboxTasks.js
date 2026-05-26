async function createBlackboxTask({ apiKey, prompt, repoUrl }) {
  if (!apiKey) throw new Error('Missing apiKey');
  if (!prompt) throw new Error('Missing prompt');
  if (!repoUrl) throw new Error('Missing repoUrl');

  const response = await fetch('https://cloud.blackbox.ai/api/tasks', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      repoUrl,
      multiLaunch: true,
      selectedAgents: [
        { agent: 'blackbox', model: 'blackboxai/blackbox-pro' },
        { agent: 'claude', model: 'blackboxai/anthropic/claude-sonnet-4.5' },
        { agent: 'gemini', model: 'gemini-2.5-pro' },
      ],
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error || data?.message || 'Failed to create Blackbox task';
    throw new Error(message);
  }

  return data;
}

if (typeof window !== 'undefined') {
  window.createBlackboxTask = createBlackboxTask;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createBlackboxTask };
}
