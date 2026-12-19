export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const exam = String(body.exam || '').trim().slice(0, 120);
    const subjects = String(body.subjects || '').trim().slice(0, 400);
    const hours = Math.min(16, Math.max(0.5, Number(body.hours) || 0));
    const duration = Math.min(90, Math.max(1, Math.round(Number(body.duration) || 0)));
    const level = ['beginner', 'intermediate', 'advanced'].includes(body.level)
      ? body.level
      : 'intermediate';
    const includeRevision = body.includeRevision !== false;
    const goal = String(body.goal || '').trim().slice(0, 240);

    if (!exam || !subjects || !hours || !duration) {
      return res.status(400).json({ error: 'Missing required fields: exam, subjects, hours, duration.' });
    }

    const prompt = [
      `Create a realistic, well-paced ${duration}-day study roadmap for the "${exam}" exam.`,
      `Subjects: ${subjects}`,
      `Daily study time: ${hours} hours`,
      `Difficulty level: ${level}`,
      includeRevision ? 'Include strategic spaced revision and mock test days.' : 'Focus on steady topic coverage.',
      goal ? `Additional student goal: ${goal}` : '',
      '',
      'Return ONLY a valid JSON array with exactly one object per day (no markdown fences, no commentary).',
      'Schema for each item:',
      '{ "day": 1, "subject": "string", "topic": "string", "kind": "learn" | "practice" | "revision" | "mock", "tasks": ["task 1", "task 2", "task 3"], "hours": number, "resources": [{ "label": "YouTube tutorial", "type": "youtube", "url": "https://www.youtube.com/results?search_query=..." }, { "label": "HackerRank Practice", "type": "hackerrank", "url": "https://www.hackerrank.com/domains/..." }] }',
    ]
      .filter(Boolean)
      .join('\n');

    const parseDays = (rawText) => {
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim();
      try {
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // Fallback: parse "Day X | Topic | Task" lines
      }
      const lines = rawText.split('\n').filter((l) => l.includes('|'));
      return lines.map((line, i) => {
        const parts = line.split('|').map((p) => p.trim());
        const subject = parts[1] ? parts[1].split(':')[0].trim() : subjects.split(',')[0].trim();
        const kind = /mock|test/i.test(line)
          ? 'mock'
          : /revise|revision|review/i.test(line)
            ? 'revision'
            : /practice|solve|drill/i.test(line)
              ? 'practice'
              : 'learn';
        return {
          day: i + 1,
          subject,
          topic: parts[1] || `Day ${i + 1} Focus`,
          kind,
          tasks: (parts[2] || 'Focused study session and short recall review')
            .split(/[;•]+/)
            .map((t) => t.trim())
            .filter(Boolean),
          hours,
        };
      });
    };

    // 1. Try Groq API (fast, already configured in Vercel env)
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
          messages: [
            {
              role: 'system',
              content:
                'You are an expert study planner. Output strictly valid JSON arrays matching the requested schema.',
            },
            { role: 'user', content: prompt },
          ],
          max_tokens: 3200,
          temperature: 0.55,
        }),
      });

      if (groqRes.ok) {
        const data = await groqRes.json();
        const content = data.choices?.[0]?.message?.content || '';
        const days = parseDays(content);
        if (days.length > 0) {
          return res.status(200).json({ provider: 'groq', days, roadmap: content });
        }
      }
    }

    // 2. Fallback to Gemini API if configured
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const days = parseDays(content);
        if (days.length > 0) {
          return res.status(200).json({ provider: 'gemini', days, roadmap: content });
        }
      }
    }

    return res.status(503).json({
      error: 'No AI provider available right now.',
      code: 'NO_PROVIDER',
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to generate roadmap.',
      details: error instanceof Error ? error.message : String(error),
    });
  }
}
