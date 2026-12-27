// Server only. A light model first because learners are waiting; a stronger one if it fails.
export async function geminiJson(parts, schema) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw Object.assign(new Error('The voice checker is not switched on yet.'), { status: 503 });
  const models = [process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite', 'gemini-3.8-flash'];
  for (const [i, model] of models.entries()) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', responseSchema: schema, thinkingConfig: { thinkingLevel: 'low' } } }),
        signal: AbortSignal.timeout(i ? 20000 : 12000),
      });
      if (!r.ok) { console.error('gemini', model, r.status, await r.text()); continue; }
      const data = await r.json();
      const out = JSON.parse(data.candidates[0].content.parts.map((p) => p.text || '').join(''));
      console.log('gemini ok', model);
      return out;
    } catch (e) { console.error('gemini', model, e.message); }
  }
  throw Object.assign(new Error('Pip is busy right now. Please try again.'), { status: 502 });
}
