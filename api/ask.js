export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const context = body.context && typeof body.context === 'object' ? body.context : {};

    const cleanedMessages = messages
      .filter(
        (m) =>
          m &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0
      )
      .slice(-10)
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 1800),
      }));

    if (cleanedMessages.length === 0) {
      return res.status(400).json({ error: 'Please include a study question.' });
    }

    const planTitle = String(context.exam || '').trim().slice(0, 120);
    const activeDayTopic = String(context.topic || '').trim().slice(0, 160);
    const activeSubject = String(context.subject || '').trim().slice(0, 120);

    const systemPrompt = [
      'You are StudyCraft AI, a calm, rigorous, encouraging tutor helping a student actually understand concepts.',
      planTitle ? `Active roadmap: ${planTitle}.` : '',
      activeSubject ? `Current subject: ${activeSubject}.` : '',
      activeDayTopic ? `Current day focus: ${activeDayTopic}.` : '',
      'Give structured, clear explanations with short headings, bullet points, or concise code snippets when helpful.',
      'End with one short active-recall check question so the student can test their understanding.',
    ]
      .filter(Boolean)
      .join(' ');

    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'system', content: systemPrompt }, ...cleanedMessages],
          max_tokens: 900,
          temperature: 0.45,
        }),
      });

      if (groqRes.ok) {
        const data = await groqRes.json();
        const reply = data.choices?.[0]?.message?.content?.trim();
        if (reply) {
          return res.status(200).json({ provider: 'groq', reply });
        }
      }
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const contents = cleanedMessages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
          }),
        }
      );

      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) {
          return res.status(200).json({ provider: 'gemini', reply });
        }
      }
    }

    return res.status(503).json({
      error: 'No AI provider is configured in this environment.',
      code: 'NO_PROVIDER',
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to answer study question.',
      details: error instanceof Error ? error.message : String(error),
    });
  }
}
