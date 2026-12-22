import {
  BrainCircuit,
  Workflow,
  Server,
  Layout,
  Cloud,
  Code2,
  ArrowUpRight,
} from 'lucide-react';

interface SkillGroup {
  index: string;
  category: string;
  tagline: string;
  icon: typeof BrainCircuit;
  span: string;
  accent: {
    iconBg: string;
    iconText: string;
    badge: string;
    borderHover: string;
    glow: string;
  };
  skills: string[];
  proof: string[];
}

const SKILL_GROUPS: SkillGroup[] = [
  {
    index: '01',
    category: 'AI, LLMs & Fine-Tuning',
    tagline: 'Transformer architectures from scratch, quantization, and parameter-efficient fine-tuning',
    icon: BrainCircuit,
    span: 'md:col-span-2 lg:col-span-2',
    accent: {
      iconBg: 'bg-primary/15 border-primary/30',
      iconText: 'text-primary',
      badge: 'border-primary/25 bg-primary/10 text-foreground hover:border-primary/60 hover:bg-primary/15',
      borderHover: 'hover:border-primary/50',
      glow: 'from-primary/15 via-violet-500/10 to-transparent',
    },
    skills: [
      'PyTorch',
      'Transformers',
      'QLoRA',
      'PEFT',
      'llama.cpp',
      'Scikit-learn',
      'OpenCV',
      'NVIDIA NIM',
    ],
    proof: ['Glass-GPT', 'Model Distillation Pipeline', 'T5 Summarizer', 'Protein-Bind'],
  },
  {
    index: '02',
    category: 'RAG, Agents & Evals',
    tagline: 'Stateful orchestration, vector search, and strict schema-validated evals',
    icon: Workflow,
    span: 'md:col-span-1 lg:col-span-1',
    accent: {
      iconBg: 'bg-emerald-500/15 border-emerald-500/30',
      iconText: 'text-emerald-400',
      badge: 'border-emerald-500/20 bg-emerald-500/5 text-foreground hover:border-emerald-400/50 hover:bg-emerald-500/10',
      borderHover: 'hover:border-emerald-400/45',
      glow: 'from-emerald-500/15 via-cyan-500/10 to-transparent',
    },
    skills: [
      'LangGraph',
      'LangChain',
      'Qdrant',
      'Tavily',
      'Pydantic',
      'OpenAI API',
      'pytest',
    ],
    proof: ['Agentic Adaptive RAG', 'Model Distillation Pipeline'],
  },
  {
    index: '03',
    category: 'Backend & Serving',
    tagline: 'Async inference APIs, streaming responses, and production web services',
    icon: Server,
    span: 'md:col-span-1 lg:col-span-1',
    accent: {
      iconBg: 'bg-sky-500/15 border-sky-500/30',
      iconText: 'text-sky-400',
      badge: 'border-border bg-background/60 text-foreground hover:border-sky-400/50 hover:bg-sky-500/10',
      borderHover: 'hover:border-sky-400/45',
      glow: 'from-sky-500/15 via-primary/10 to-transparent',
    },
    skills: [
      'FastAPI',
      'Gradio',
      'SSE Streaming',
      'Node.js',
      'Express.js',
      'Flask',
      'REST APIs',
    ],
    proof: ['Glass-GPT', 'Agentic Adaptive RAG', 'T5 Summarizer'],
  },
  {
    index: '04',
    category: 'Frontend & Interfaces',
    tagline: 'Interactive studios, dashboards, and responsive full-stack web apps',
    icon: Layout,
    span: 'md:col-span-1 lg:col-span-1',
    accent: {
      iconBg: 'bg-violet-500/15 border-violet-500/30',
      iconText: 'text-violet-400',
      badge: 'border-border bg-background/60 text-foreground hover:border-violet-400/50 hover:bg-violet-500/10',
      borderHover: 'hover:border-violet-400/45',
      glow: 'from-violet-500/15 via-primary/10 to-transparent',
    },
    skills: [
      'React',
      'Next.js',
      'Tailwind CSS',
      'Vite',
      'Streamlit',
      'HTML / CSS',
    ],
    proof: ['Protein-Bind', 'Agentic Adaptive RAG', 'Job Portal'],
  },
  {
    index: '05',
    category: 'Languages',
    tagline: 'Core systems, ML, robotics, and web engineering languages',
    icon: Code2,
    span: 'md:col-span-1 lg:col-span-1',
    accent: {
      iconBg: 'bg-primary/15 border-primary/30',
      iconText: 'text-primary',
      badge: 'border-border bg-background/60 text-foreground hover:border-primary/50 hover:bg-primary/10',
      borderHover: 'hover:border-primary/45',
      glow: 'from-primary/12 via-sky-500/10 to-transparent',
    },
    skills: ['Python', 'C++', 'TypeScript', 'JavaScript', 'Java', 'SQL'],
    proof: ['Glass-GPT', 'Kinova Bionic Hand (BARC)'],
  },
  {
    index: '06',
    category: 'Cloud, Data & MLOps',
    tagline: 'Containerized deployments, relational/document stores, and CI workflows',
    icon: Cloud,
    span: 'md:col-span-2 lg:col-span-3',
    accent: {
      iconBg: 'bg-cyan-500/15 border-cyan-500/30',
      iconText: 'text-cyan-400',
      badge: 'border-border bg-background/60 text-foreground hover:border-cyan-400/50 hover:bg-cyan-500/10',
      borderHover: 'hover:border-cyan-400/45',
      glow: 'from-cyan-500/12 via-emerald-500/8 to-transparent',
    },
    skills: [
      'Docker',
      'Hugging Face Spaces',
      'AWS EC2',
      'Nginx',
      'GitHub Actions',
      'PostgreSQL',
      'MongoDB',
      'MySQL',
      'Git',
      'ROS',
    ],
    proof: ['Glass-GPT', 'Cyber Honeypot', 'Agentic Adaptive RAG', 'Kinova Bionic Hand'],
  },
];

const UNIQUE_SKILLS_COUNT = new Set(SKILL_GROUPS.flatMap((g) => g.skills)).size;
const PROOF_PROJECTS_COUNT = new Set(SKILL_GROUPS.flatMap((g) => g.proof)).size;

const Skills = () => {
  const scrollToProjects = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="skills" className="py-20 md:py-24 px-4 relative overflow-hidden">
      {/* Subtle architectural divider glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,hsl(var(--primary)/0.08),transparent_55%)]" />

      <div className="container mx-auto max-w-6xl relative z-10">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-primary mb-3 px-3 py-1 rounded-full border border-primary/25 bg-primary/10">
            Capabilities & Stack
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-gradient">
            Tech Stack
          </h2>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
            Production tools across LLM engineering, agentic RAG pipelines, model serving, and full-stack development — backed by shipped projects rather than self-rated bars.
          </p>
        </div>

        {/* Asymmetric bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {SKILL_GROUPS.map((group) => {
            const Icon = group.icon;
            return (
              <div
                key={group.category}
                className={`group relative rounded-2xl border border-border bg-card/75 backdrop-blur-md p-5 md:p-6 transition-all duration-300 ${group.span} ${group.accent.borderHover} hover:-translate-y-0.5 flex flex-col`}
              >
                {/* Soft hover gradient wash */}
                <div
                  className={`pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br ${group.accent.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                />

                <div className="relative flex flex-col h-full">
                  {/* Top row: icon + title + monospace index */}
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-2.5 rounded-xl border ${group.accent.iconBg} shrink-0`}>
                        <Icon className={`h-5 w-5 ${group.accent.iconText}`} />
                      </div>
                      <h3 className="text-base md:text-lg font-semibold text-foreground leading-snug whitespace-nowrap">
                        {group.category}
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground/70 pt-1 shrink-0">
                      {group.index}
                    </span>
                  </div>

                  <p className="text-xs md:text-sm text-muted-foreground mb-4 leading-relaxed">
                    {group.tagline}
                  </p>

                  {/* Skill pills */}
                  <div className="flex flex-wrap gap-2 mb-5">
                    {group.skills.map((skill) => (
                      <span
                        key={skill}
                        className={`font-mono text-xs px-3 py-1.5 rounded-lg border transition-colors duration-200 ${group.accent.badge}`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Built-with proof footer */}
                  <div className="mt-auto pt-4 border-t border-border/60 flex items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                      <span className="uppercase tracking-wider text-[10px] font-mono text-muted-foreground/80">
                        Used in
                      </span>
                      {group.proof.map((proj, idx) => (
                        <span key={proj} className="inline-flex items-center gap-2 text-foreground/85">
                          <span>{proj}</span>
                          {idx < group.proof.length - 1 && (
                            <span className="text-muted-foreground/50" aria-hidden="true">·</span>
                          )}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={scrollToProjects}
                      aria-label={`View ${group.category} projects`}
                      className="shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Auto-computed summary strip */}
        <div className="mt-8 rounded-2xl border border-border/70 bg-card/40 backdrop-blur-sm px-6 py-4 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-bold text-gradient">{UNIQUE_SKILLS_COUNT}</span>
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Core Technologies</span>
          </div>
          <div className="hidden sm:block h-5 w-px bg-border" />
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-bold text-gradient">{SKILL_GROUPS.length}</span>
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Focus Areas</span>
          </div>
          <div className="hidden sm:block h-5 w-px bg-border" />
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-bold text-gradient">{PROOF_PROJECTS_COUNT}+</span>
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Shipped Projects Referenced</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
