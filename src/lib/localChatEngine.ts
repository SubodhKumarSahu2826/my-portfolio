import knowledge from '@/data/portfolioKnowledge.json';

export type ChatAction =
  | { label: string; kind: 'url'; url: string }
  | { label: string; kind: 'scroll'; sectionId: string }
  | { label: string; kind: 'contact' }
  | { label: string; kind: 'prompt'; prompt: string };

export interface ChatResponse {
  text: string;
  actions: ChatAction[];
  source: 'local' | 'ai';
}

export const QUICK_PROMPTS = [
  'Explain Glass-GPT',
  'Distillation Pipeline metrics',
  'How does Adaptive RAG work?',
  'BARC internship',
  'Tech stack',
  'Contact Subodh',
];

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'about', 'tell', 'me', 'you', 'your', 'his', 'him', 'what', 'which',
  'who', 'how', 'does', 'do', 'did', 'can', 'could', 'would', 'should',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'and', 'or', 'it', 'this',
  'that', 'my', 'i', 'please', 'explain', 'show', 'give', 'more', 'any',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.+/-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function projectToActions(project: (typeof knowledge.projects)[number]): ChatAction[] {
  const actions: ChatAction[] = [];
  if (project.liveDemo) {
    actions.push({ label: 'Live Demo', kind: 'url', url: project.liveDemo });
  }
  if (project.github) {
    actions.push({ label: 'View Code', kind: 'url', url: project.github });
  }
  actions.push({ label: 'See in Projects', kind: 'scroll', sectionId: 'projects' });
  return actions;
}

export function scoreProject(query: string, project: (typeof knowledge.projects)[number]): number {
  const q = query.toLowerCase();
  const tokens = tokenize(q);
  let score = 0;

  if (q.includes(project.title.toLowerCase())) score += 12;
  if (q.includes(project.id.replace('-', ' '))) score += 10;

  for (const kw of project.keywords) {
    if (kw.includes(' ') && q.includes(kw)) {
      score += 6;
    } else if (tokens.includes(kw) || (kw.length > 3 && q.includes(kw))) {
      score += 4;
    }
  }

  const hay = `${project.title} ${project.category} ${project.summary} ${project.details} ${project.tech.join(' ')}`.toLowerCase();
  for (const tok of tokens) {
    if (hay.includes(tok)) score += 1.5;
  }

  if (project.featured && score > 0) score += 0.5;
  return score;
}

export function buildLocalActionsForQuery(query: string): ChatAction[] {
  const q = query.toLowerCase();
  if (/(contact|hire|email|reach|message|collaborat|freelance|role|job|opportunity)/.test(q)) {
    return [
      { label: 'Send a Message', kind: 'contact' },
      { label: 'LinkedIn', kind: 'url', url: knowledge.profile.links.linkedin },
      { label: 'Email Directly', kind: 'url', url: `mailto:${knowledge.profile.email}` },
    ];
  }
  if (/(resume|cv|download|pdf)/.test(q)) {
    return [
      { label: 'Open Resume PDF', kind: 'url', url: knowledge.profile.resumeUrl },
      { label: 'Send a Message', kind: 'contact' },
    ];
  }

  const ranked = knowledge.projects
    .map((p) => ({ project: p, score: scoreProject(query, p) }))
    .filter((r) => r.score >= 4)
    .sort((a, b) => b.score - a.score);

  if (ranked.length > 0) {
    return projectToActions(ranked[0].project);
  }

  return [
    { label: 'Explain Glass-GPT', kind: 'prompt', prompt: 'Explain Glass-GPT' },
    { label: 'Distillation metrics', kind: 'prompt', prompt: 'Distillation Pipeline metrics' },
    { label: 'Contact Subodh', kind: 'contact' },
  ];
}

export function getLocalAnswer(query: string): ChatResponse {
  const q = query.trim().toLowerCase();

  if (!q || /^(hi|hello|hey|yo|sup|namaste|good (morning|afternoon|evening))\b/.test(q)) {
    return {
      source: 'local',
      text: `Hey! I'm Subodh's interactive portfolio assistant. I can walk you through his AI/ML projects (Glass-GPT, Model Distillation Pipeline, Agentic Adaptive RAG), his BARC internship, tech stack, or help you send him a message directly.`,
      actions: [
        { label: 'Explain Glass-GPT', kind: 'prompt', prompt: 'Explain Glass-GPT' },
        { label: 'Best AI Projects', kind: 'prompt', prompt: 'What are your best AI projects?' },
        { label: 'Send a Message', kind: 'contact' },
      ],
    };
  }

  if (/(contact|hire|email|reach|message|talk to|connect|collaborat|freelance|internship offer|job offer)/.test(q)) {
    return {
      source: 'local',
      text: `You can reach ${knowledge.profile.name} directly at ${knowledge.profile.email}, connect on LinkedIn, or click "Send a Message" below to fill out a quick form right inside this chat (powered by EmailJS).`,
      actions: [
        { label: 'Send a Message', kind: 'contact' },
        { label: 'LinkedIn', kind: 'url', url: knowledge.profile.links.linkedin },
        { label: 'Scroll to Contact', kind: 'scroll', sectionId: 'contact' },
      ],
    };
  }

  if (/(resume|cv|download|pdf)/.test(q)) {
    return {
      source: 'local',
      text: `You can open or download Subodh's latest resume PDF right below. Want a quick summary of his projects or BARC experience too?`,
      actions: [
        { label: 'Open Resume PDF', kind: 'url', url: knowledge.profile.resumeUrl },
        { label: 'BARC internship', kind: 'prompt', prompt: 'Tell me about the BARC internship' },
        { label: 'Send a Message', kind: 'contact' },
      ],
    };
  }

  if (/(certif|google cloud|linux foundation|achievement|award|cloud engineer)/.test(q)) {
    const certs = knowledge.certifications
      .map((c) => `• ${c.title} (${c.issuer}, ${c.year})`)
      .join('\n');
    return {
      source: 'local',
      text: `Subodh's certifications & key milestones:\n${certs}\n• Software Development Intern at BARC (2024) — Kinova bionic arm control software`,
      actions: [
        { label: 'See Achievements', kind: 'scroll', sectionId: 'achievements' },
        { label: 'BARC internship', kind: 'prompt', prompt: 'Tell me about the BARC internship' },
      ],
    };
  }

  if (/(barc|intern|internship|experience|work history|ieee|ecell|leadership|bhabha)/.test(q)) {
    const expText = knowledge.experience
      .map((e) => `• ${e.role} — ${e.organization} (${e.period}): ${e.description}`)
      .join('\n\n');
    return {
      source: 'local',
      text: `Here is Subodh's experience & leadership:\n\n${expText}`,
      actions: [
        { label: 'See Experience', kind: 'scroll', sectionId: 'experience' },
        { label: 'Kinova Project', kind: 'prompt', prompt: 'Tell me about the Kinova Bionic Hand project' },
        { label: 'Send a Message', kind: 'contact' },
      ],
    };
  }

  if (/(skill|tech stack|stack|technologies|tools|languages|frameworks)/.test(q)) {
    const lines = Object.entries(knowledge.skills)
      .map(([group, items]) => `• ${group}: ${items.join(', ')}`)
      .join('\n');
    return {
      source: 'local',
      text: `Subodh's core stack across AI/ML and full-stack engineering:\n\n${lines}`,
      actions: [
        { label: 'See Skills Section', kind: 'scroll', sectionId: 'skills' },
        { label: 'Best AI Projects', kind: 'prompt', prompt: 'What are your best AI projects?' },
      ],
    };
  }

  if (/(best|top|featured|all|list|what).*(project|build|work)/.test(q) || /^projects?$/.test(q)) {
    const featured = knowledge.projects.filter((p) => p.featured);
    const list = featured
      .map((p) => `• ${p.title} (${p.category}): ${p.summary}`)
      .join('\n\n');
    return {
      source: 'local',
      text: `Here are Subodh's flagship AI projects (plus ${knowledge.projects.length - featured.length} more across ML, robotics, CV, and full-stack):\n\n${list}`,
      actions: [
        { label: 'Explain Glass-GPT', kind: 'prompt', prompt: 'Explain Glass-GPT' },
        { label: 'Distillation metrics', kind: 'prompt', prompt: 'Distillation Pipeline metrics' },
        { label: 'Adaptive RAG', kind: 'prompt', prompt: 'How does Adaptive RAG work?' },
        { label: 'Browse All Projects', kind: 'scroll', sectionId: 'projects' },
      ],
    };
  }

  // Score against individual projects
  const ranked = knowledge.projects
    .map((p) => ({ project: p, score: scoreProject(query, p) }))
    .sort((a, b) => b.score - a.score);

  if (ranked[0] && ranked[0].score >= 3) {
    const p = ranked[0].project;
    const metricsLine = p.metrics.length > 0 ? `\n\nKey highlights: ${p.metrics.join(' · ')}` : '';
    return {
      source: 'local',
      text: `${p.title} (${p.category})\n\n${p.summary}\n\n${p.details}${metricsLine}\n\nStack: ${p.tech.join(', ')}`,
      actions: projectToActions(p),
    };
  }

  if (/(who is|about subodh|background|bio|introduce|summary)/.test(q)) {
    return {
      source: 'local',
      text: `${knowledge.profile.name} is a ${knowledge.profile.headline}. ${knowledge.profile.summary}\n\nRecent highlights include rebuilding GPT-2 Small from scratch (Glass-GPT), building a $0 QLoRA distillation pipeline hitting 0.750 teacher F1, orchestrating an Agentic Adaptive RAG system in LangGraph, and interning at BARC on bionic arm control software.`,
      actions: [
        { label: 'Explain Glass-GPT', kind: 'prompt', prompt: 'Explain Glass-GPT' },
        { label: 'GitHub', kind: 'url', url: knowledge.profile.links.github },
        { label: 'Send a Message', kind: 'contact' },
      ],
    };
  }

  return {
    source: 'local',
    text: `I can help with Subodh's AI/ML projects (Glass-GPT, Model Distillation Pipeline, Agentic Adaptive RAG, T5 Summarizer, Kinova Bionic Hand, Protein-Bind), his BARC internship, certifications, tech stack, resume, or sending him a message. Try one of the quick options below!`,
    actions: [
      { label: 'Explain Glass-GPT', kind: 'prompt', prompt: 'Explain Glass-GPT' },
      { label: 'Distillation metrics', kind: 'prompt', prompt: 'Distillation Pipeline metrics' },
      { label: 'How does Adaptive RAG work?', kind: 'prompt', prompt: 'How does Adaptive RAG work?' },
      { label: 'Send a Message', kind: 'contact' },
    ],
  };
}
