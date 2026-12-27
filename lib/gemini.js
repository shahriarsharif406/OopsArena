// Server only. Tries the configured model first, then a lighter one if it is busy.
export async function geminiJson(parts, schema) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw Object.assign(new Error('The voice checker is not switched on yet.'), { status: 503 });
  const models = [process.env.GEMINI_MODEL || 'gemini-3.8-flash', 'gemini-3.5-flash-lite'];
  for (const model of models) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', responseSchema: schema } }),
        signal: AbortSignal.timeout(25000),
      });
      if (!r.ok) { console.error('gemini', model, r.status, await r.text()); continue; }
      const data = await r.json();
      return JSON.parse(data.candidates[0].content.parts.map((p) => p.text || '').join(''));
    } catch (e) { console.error('gemini', model, e.message); }
  }
  throw Object.assign(new Error('Pip is busy right now. Please try again.'), { status: 502 });
}
