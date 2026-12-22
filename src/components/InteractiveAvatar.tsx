import { useRef, useState } from 'react';
import { MessageSquare, Sparkles } from 'lucide-react';
import avatarHero from '@/assets/avatar-hero.jpg';
import { useAvatarChat } from '@/context/AvatarChatContext';

const STATE_META = {
  idle: {
    dot: 'bg-emerald-400',
    label: 'Online · Ask about my projects',
    ringStyle: '0 0 0 1px rgba(56, 189, 248, 0.35), 0 24px 60px rgba(0, 0, 0, 0.5)',
    borderColor: 'border-primary/35',
  },
  thinking: {
    dot: 'bg-amber-400 animate-pulse',
    label: 'Thinking through project details...',
    ringStyle: '0 0 0 2px rgba(251, 191, 36, 0.65), 0 0 42px rgba(251, 191, 36, 0.25)',
    borderColor: 'border-amber-400/60',
  },
  talking: {
    dot: 'bg-sky-400 animate-pulse',
    label: 'Replying in chat...',
    ringStyle: '0 0 0 2px rgba(56, 189, 248, 0.8), 0 0 48px rgba(56, 189, 248, 0.35)',
    borderColor: 'border-sky-400/70',
  },
} as const;

const InteractiveAvatar = () => {
  const { avatarState, openChat } = useAvatarChat();
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 32, active: false });

  const meta = STATE_META[avatarState];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: -(py - 0.5) * 16,
      ry: (px - 0.5) * 18,
      mx: px * 100,
      my: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 32, active: false });
  };

  const motionClass =
    avatarState === 'thinking'
      ? 'avatar-motion-thinking'
      : avatarState === 'talking'
      ? 'avatar-motion-talking'
      : 'avatar-motion-idle';

  return (
    <div className="flex flex-col items-center lg:items-end w-full">
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={() => openChat()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openChat();
          }
        }}
        aria-label="Open interactive AI assistant for Subodh's projects and contact"
        className="avatar-stage relative w-full max-w-[420px] cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-3xl"
      >
        {/* Ambient radial halo */}
        <div
          className="pointer-events-none absolute -inset-4 rounded-[2rem] blur-2xl opacity-60 transition-all duration-500"
          style={{
            background:
              avatarState === 'thinking'
                ? 'radial-gradient(circle, rgba(251,191,36,0.28), transparent 68%)'
                : avatarState === 'talking'
                ? 'radial-gradient(circle, rgba(56,189,248,0.34), rgba(168,85,247,0.18) 55%, transparent 72%)'
                : 'radial-gradient(circle, rgba(56,189,248,0.26), rgba(168,85,247,0.16) 55%, transparent 72%)',
          }}
        />

        {/* 3D tilting frame */}
        <div
          className={`avatar-tilt relative aspect-[16/10] w-full rounded-3xl border ${meta.borderColor} overflow-hidden bg-card/80 backdrop-blur-md transition-[border-color,box-shadow] duration-300 ${
            tilt.active ? '' : motionClass
          }`}
          style={{
            boxShadow: meta.ringStyle,
            transform: tilt.active
              ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(1.02)`
              : undefined,
          }}
        >
          <img
            src={avatarHero}
            alt="Subodh Kumar Sahu stylized 3D interactive avatar"
            className="w-full h-full object-cover object-center transition-transform duration-300"
            style={{
              transform: tilt.active
                ? `scale(1.06) translate3d(${(-tilt.ry * 0.45).toFixed(1)}px, ${(tilt.rx * 0.35).toFixed(1)}px, 0)`
                : 'scale(1.02)',
            }}
          />

          {/* Orbiting holographic ring overlay */}
          <div
            className={`pointer-events-none absolute -inset-[12%] rounded-full border border-sky-400/25 border-dashed ${
              avatarState === 'idle' ? 'avatar-orbit-slow' : 'avatar-orbit-fast'
            }`}
          />

          {/* Pointer specular sheen */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 1 : 0.35,
              background: `radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.18), transparent 55%)`,
            }}
          />

          {/* Bottom gradient scrim + live pill */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background/90 via-background/45 to-transparent" />

          <div className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-background/75 backdrop-blur-md border border-border/80 px-3 py-1 text-xs font-medium text-foreground">
            <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
            <span>{meta.label}</span>
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-background/70 backdrop-blur-md border border-border/60 rounded-full px-2.5 py-1">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>AI Assistant</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-full px-3 py-1.5 shadow-lg transition-transform duration-200 group-hover:scale-105">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Chat with me</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick ask starter pills underneath avatar */}
      <div className="mt-4 flex flex-wrap justify-center lg:justify-end gap-2 max-w-[420px]">
        {['Explain Glass-GPT', 'Distillation metrics', 'Ask for contact'].map((label) => (
          <button
            key={label}
            type="button"
            onClick={() => openChat(label === 'Ask for contact' ? 'How can I contact Subodh?' : label)}
            className="text-xs px-3 py-1.5 rounded-full bg-card/80 border border-border hover:border-primary/60 hover:text-primary text-muted-foreground transition-colors"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default InteractiveAvatar;
