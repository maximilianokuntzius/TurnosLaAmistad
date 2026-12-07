exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' } };
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }
  try {
    const { apiKey, prompt } = JSON.parse(event.body || '{}');
    if (!apiKey || !prompt) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Falta apiKey o prompt' }) };
    }
    const body = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
    });
    const endpoints = apiKey.startsWith('AQ.')
      ? [
          { url: `https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, headers: { 'Content-Type': 'application/json' } },
          { url: `https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`, headers: { 'Content-Type': 'application/json' } },
          { url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey } }
        ]
      : [
          { url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, headers: { 'Content-Type': 'application/json' } },
          { url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`, headers: { 'Content-Type': 'application/json' } }
        ];

    let lastStatus = 500;
    let lastText = '';
    for (const ep of endpoints) {
      const res = await fetch(ep.url, { method: 'POST', headers: ep.headers, body });
      if (res.ok) {
        const data = await res.json();
        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify(data)
        };
      }
      lastStatus = res.status;
      lastText = await res.text().catch(() => '');
    }
    return {
      statusCode: lastStatus,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: `HTTP ${lastStatus}`, detail: lastText.slice(0, 300) })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message || 'Server error' }) };
  }
};
