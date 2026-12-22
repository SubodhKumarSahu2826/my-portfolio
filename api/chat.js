import { readFileSync } from 'node:fs';

let cachedKnowledge = null;

function loadKnowledge() {
  if (!cachedKnowledge) {
    const raw = readFileSync(
      new URL('../src/data/portfolioKnowledge.json', import.meta.url),
      'utf8'
    );
    cachedKnowledge = JSON.parse(raw);
  }
  return cachedKnowledge;
}

function buildContext(knowledge, query) {
  const q = String(query || '').toLowerCase();
  const tokens = q.split(/[^a-z0-9.+/-]+/).filter((t) => t.length > 2);

  const scoredProjects = knowledge.projects.map((p) => {
    let score = p.featured ? 1 : 0;
    const hay = `${p.title} ${p.category} ${p.summary} ${p.details} ${p.tech.join(' ')} ${(p.keywords || []).join(' ')}`.toLowerCase();
    if (q.includes(p.title.toLowerCase())) score += 10;
    for (const t of tokens) {
      if (hay.includes(t)) score += 2;
    }
    return { project: p, score };
  });

  scoredProjects.sort((a, b) => b.score - a.score);
  const topProjects = scoredProjects.slice(0, 5).map((s) => s.project);
  const projectList = knowledge.projects.map((p) => `- ${p.title} (${p.category})`).join('\n');

  const projectsBlock = topProjects
    .map(
      (p) =>
        `### ${p.title} (${p.category})\nSummary: ${p.summary}\nDetails: ${p.details}\nTech: ${p.tech.join(', ')}\nMetrics: ${(p.metrics || []).join(' | ') || 'N/A'}\nLive Demo: ${p.liveDemo || 'None'}\nGitHub: ${p.github || 'None'}`
    )
    .join('\n\n');

  const expBlock = knowledge.experience
    .map((e) => `- ${e.role} @ ${e.organization} (${e.period}): ${e.description}`)
    .join('\n');

  const certBlock = knowledge.certifications
    .map((c) => `- ${c.title} (${c.issuer}, ${c.year})`)
    .join('\n');

  const skillsBlock = Object.entries(knowledge.skills)
    .map(([k, v]) => `- ${k}: ${v.join(', ')}`)
    .join('\n');

  return [
    `PROFILE: ${knowledge.profile.name} — ${knowledge.profile.headline}`,
    `SUMMARY: ${knowledge.profile.summary}`,
    `EMAIL: ${knowledge.profile.email}`,
    `RESUME: ${knowledge.profile.resumeUrl}`,
    `LINKS: GitHub ${knowledge.profile.links.github} | LinkedIn ${knowledge.profile.links.linkedin} | HuggingFace ${knowledge.profile.links.huggingface}`,
    `\nALL PROJECTS:\n${projectList}`,
    `\nRELEVANT PROJECT DETAILS:\n${projectsBlock}`,
    `\nEXPERIENCE:\n${expBlock}`,
    `\nCERTIFICATIONS:\n${certBlock}`,
    `\nSKILLS:\n${skillsBlock}`,
  ].join('\n');
}

function buildSystemPrompt(context) {
  return `You are the interactive AI portfolio assistant for Subodh Kumar Sahu.
Speak warmly, concisely, and technically (2-5 sentences or tight bullets).
Answer ONLY using the grounded portfolio context below. Never invent metrics, deployments, dates, or links that are not in the context. If asked something outside the context, say you don't have that detail and offer to help connect the visitor with Subodh.
When relevant, mention real metrics (e.g., 124M params, O(n) KV cache, 0.750 field-F1, 100% schema validity, 690/70 corpus, 7-node LangGraph workflow) and keep plain text readable (no excessive markdown headers).

CONTEXT:
${context}`;
}

async function callGemini(systemPrompt, messages, model) {
  const apiKey = process.env.GEMINI_API_KEY;
  const targetModel = model || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.4, maxOutputTokens: 450 },
    }),
  });

  if (!resp.ok) {
    throw new Error(`Gemini HTTP ${resp.status}`);
  }
  const data = await resp.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty Gemini response');
  return text.trim();
}

async function callOpenAICompatible(endpoint, apiKey, model, systemPrompt, messages) {
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      temperature: 0.4,
      max_tokens: 450,
    }),
  });

  if (!resp.ok) {
    throw new Error(`LLM HTTP ${resp.status}`);
  }
  const data = await resp.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Empty LLM response');
  return text.trim();
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasGroq = Boolean(process.env.GROQ_API_KEY);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);

  if (!hasGemini && !hasGroq && !hasOpenAI) {
    return res.status(503).json({ error: 'llm_not_configured' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const message = String(body.message || '').trim().slice(0, 800);
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const history = rawHistory
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 800) }));

    const messages = [...history, { role: 'user', content: message }];
    const knowledge = loadKnowledge();
    const systemPrompt = buildSystemPrompt(buildContext(knowledge, message));
    const customModel = process.env.CHAT_MODEL;

    let reply;
    let provider;
    if (hasGemini) {
      reply = await callGemini(systemPrompt, messages, customModel);
      provider = 'gemini';
    } else if (hasGroq) {
      reply = await callOpenAICompatible(
        'https://api.groq.com/openai/v1/chat/completions',
        process.env.GROQ_API_KEY,
        customModel || 'llama-3.3-70b-versatile',
        systemPrompt,
        messages
      );
      provider = 'groq';
    } else {
      reply = await callOpenAICompatible(
        'https://api.openai.com/v1/chat/completions',
        process.env.OPENAI_API_KEY,
        customModel || 'gpt-4o-mini',
        systemPrompt,
        messages
      );
      provider = 'openai';
    }

    return res.status(200).json({ reply, provider });
  } catch (err) {
    console.error('[/api/chat] error:', err?.message || err);
    return res.status(502).json({ error: 'llm_request_failed' });
  }
}
