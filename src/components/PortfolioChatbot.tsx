import { useEffect, useRef, useState } from 'react';
import {
  X,
  Send,
  MessageSquare,
  Mail,
  ExternalLink,
  ArrowDown,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import emailjs from '@emailjs/browser';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import avatarBust from '@/assets/avatar-bust.jpg';
import knowledge from '@/data/portfolioKnowledge.json';
import { useAvatarChat } from '@/context/AvatarChatContext';
import {
  ChatAction,
  QUICK_PROMPTS,
  buildLocalActionsForQuery,
  getLocalAnswer,
} from '@/lib/localChatEngine';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: 'ai' | 'local';
  actions?: ChatAction[];
}

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: 'assistant',
  source: 'local',
  content:
    "Hi! I'm Subodh's interactive assistant. Ask me about Glass-GPT, the Model Distillation Pipeline, Agentic Adaptive RAG, his BARC internship, tech stack, or switch to the Contact tab to send a message directly.",
  actions: [
    { label: 'Explain Glass-GPT', kind: 'prompt', prompt: 'Explain Glass-GPT' },
    { label: 'Distillation metrics', kind: 'prompt', prompt: 'Distillation Pipeline metrics' },
    { label: 'Send a Message', kind: 'contact' },
  ],
};

const PortfolioChatbot = () => {
  const {
    isOpen,
    avatarState,
    activeTab,
    queuedPrompt,
    toggleChat,
    closeChat,
    setActiveTab,
    setAvatarState,
    clearQueuedPrompt,
  } = useAvatarChat();

  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const typeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen, activeTab]);

  useEffect(() => {
    return () => {
      if (typeTimerRef.current) window.clearInterval(typeTimerRef.current);
    };
  }, []);

  const streamAssistantMessage = (
    id: string,
    fullText: string,
    source: 'ai' | 'local',
    actions: ChatAction[]
  ) => {
    if (typeTimerRef.current) window.clearInterval(typeTimerRef.current);
    setAvatarState('talking');

    setMessages((prev) => [
      ...prev,
      { id, role: 'assistant', content: '', source, actions: [] },
    ]);

    const step = Math.max(2, Math.ceil(fullText.length / 45));
    let cursor = 0;

    typeTimerRef.current = window.setInterval(() => {
      cursor = Math.min(fullText.length, cursor + step);
      const slice = fullText.slice(0, cursor);
      const done = cursor >= fullText.length;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, content: slice, actions: done ? actions : [] } : m
        )
      );

      if (done) {
        if (typeTimerRef.current) window.clearInterval(typeTimerRef.current);
        typeTimerRef.current = null;
        setAvatarState('idle');
        setIsBusy(false);
      }
    }, 18);
  };

  const askAssistant = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || isBusy) return;

    setActiveTab('chat');
    setInput('');
    setIsBusy(true);
    setAvatarState('thinking');

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
    };

    const historySnapshot = [...messages, userMsg]
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);

    let finalText = '';
    let finalSource: 'ai' | 'local' = 'local';
    let finalActions: ChatAction[] = [];

    // Try real LLM RAG endpoint (/api/chat); seamlessly fall back to local retrieval engine
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 8000);
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query, history: historySnapshot }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        if (data && typeof data.reply === 'string' && data.reply.trim()) {
          finalText = data.reply.trim();
          finalSource = 'ai';
          finalActions = buildLocalActionsForQuery(query);
        }
      }
    } catch {
      // Expected on local Vite dev server or if no LLM key is configured — fall back below
    }

    if (!finalText) {
      await new Promise((r) => window.setTimeout(r, 420));
      const local = getLocalAnswer(query);
      finalText = local.text;
      finalSource = 'local';
      finalActions = local.actions;
    }

    streamAssistantMessage(`a-${Date.now()}`, finalText, finalSource, finalActions);
  };

  useEffect(() => {
    if (isOpen && queuedPrompt && !isBusy) {
      const prompt = queuedPrompt;
      clearQueuedPrompt();
      void askAssistant(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, queuedPrompt, isBusy]);

  const handleAction = (action: ChatAction) => {
    if (action.kind === 'url') {
      window.open(action.url, '_blank', 'noopener,noreferrer');
    } else if (action.kind === 'scroll') {
      const target = document.getElementById(action.sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        closeChat();
      }
    } else if (action.kind === 'contact') {
      setEmailSent(false);
      setActiveTab('contact');
    } else if (action.kind === 'prompt') {
      void askAssistant(action.prompt);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      toast({
        title: 'Missing details',
        description: 'Please fill in your name, email, and message.',
        variant: 'destructive',
      });
      return;
    }

    setIsSendingEmail(true);
    setAvatarState('thinking');
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          from_name: contactForm.name,
          from_email: contactForm.email,
          message: contactForm.message,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );
      setEmailSent(true);
      setContactForm({ name: '', email: '', message: '' });
      toast({
        title: 'Message Sent!',
        description: "Thanks for reaching out. Subodh will get back to you soon!",
      });
    } catch {
      toast({
        title: 'Could not send message',
        description: `Please try emailing ${knowledge.profile.email} directly.`,
        variant: 'destructive',
      });
    } finally {
      setIsSendingEmail(false);
      setAvatarState('idle');
    }
  };

  const ringClass =
    avatarState === 'thinking'
      ? 'ring-2 ring-amber-400 animate-pulse'
      : avatarState === 'talking'
      ? 'ring-2 ring-sky-400'
      : 'ring-2 ring-primary/60';

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Slide-up Chat & Contact Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Subodh AI Assistant"
          className="w-[calc(100vw-2.5rem)] sm:w-[390px] h-[540px] max-h-[78vh] rounded-2xl border border-border bg-card/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden animate-fade-in"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border bg-background/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`relative h-10 w-10 rounded-full overflow-hidden shrink-0 ${ringClass}`}>
                <img
                  src={avatarBust}
                  alt="Subodh AI avatar"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-foreground truncate">
                  Ask about Subodh
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      avatarState === 'thinking'
                        ? 'bg-amber-400 animate-pulse'
                        : avatarState === 'talking'
                        ? 'bg-sky-400 animate-pulse'
                        : 'bg-emerald-400'
                    }`}
                  />
                  <span>
                    {avatarState === 'thinking'
                      ? 'Thinking...'
                      : avatarState === 'talking'
                      ? 'Typing...'
                      : 'Projects & Contact'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={closeChat}
              aria-label="Close chat"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 p-1.5 gap-1 border-b border-border bg-background/30 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-medium transition-colors ${
                activeTab === 'chat'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Projects AI
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('contact')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-medium transition-colors ${
                activeTab === 'contact'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              Quick Contact
            </button>
          </div>

          {activeTab === 'chat' ? (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-br-sm'
                          : 'bg-muted/70 text-foreground border border-border/70 rounded-bl-sm'
                      }`}
                    >
                      {msg.content}
                    </div>

                    {msg.role === 'assistant' && msg.source && msg.content && (
                      <span className="mt-1 px-1 text-[11px] text-muted-foreground flex items-center gap-1">
                        <Sparkles className="h-2.5 w-2.5" />
                        {msg.source === 'ai' ? 'AI (RAG)' : 'Instant Local'}
                      </span>
                    )}

                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[92%]">
                        {msg.actions.map((action, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleAction(action)}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border border-primary/35 bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                          >
                            {action.kind === 'url' && <ExternalLink className="h-3 w-3" />}
                            {action.kind === 'scroll' && <ArrowDown className="h-3 w-3" />}
                            {action.kind === 'contact' && <Mail className="h-3 w-3" />}
                            <span>{action.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {avatarState === 'thinking' && (
                  <div className="flex items-start">
                    <div className="rounded-2xl rounded-bl-sm bg-muted/70 border border-border/70 px-3.5 py-2.5 flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" />
                      <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:120ms]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:240ms]" />
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              {/* Quick prompts strip */}
              <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar border-t border-border/50 pt-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isBusy}
                    onClick={() => void askAssistant(prompt)}
                    className="shrink-0 text-xs px-2.5 py-1 rounded-full border border-border bg-background/60 text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void askAssistant(input);
                }}
                className="flex items-center gap-2 p-3 border-t border-border bg-background/60"
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about a project, skill, or role..."
                  disabled={isBusy}
                  className="h-9 text-sm bg-input border-border"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={isBusy || !input.trim()}
                  className="h-9 px-3 bg-primary text-primary-foreground hover:bg-primary/90"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {emailSent ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-8">
                  <CheckCircle2 className="h-12 w-12 text-emerald-400" />
                  <h4 className="text-base font-semibold">Message sent!</h4>
                  <p className="text-sm text-muted-foreground max-w-[260px]">
                    Thanks for reaching out. Subodh will reply to your email soon.
                  </p>
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEmailSent(false)}
                    >
                      Send another
                    </Button>
                    <Button size="sm" onClick={() => setActiveTab('chat')}>
                      Back to chat
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Send a message directly to{' '}
                    <a
                      href={`mailto:${knowledge.profile.email}`}
                      className="text-primary hover:underline"
                    >
                      {knowledge.profile.email}
                    </a>{' '}
                    using the form below.
                  </p>

                  <form onSubmit={handleContactSubmit} className="space-y-3">
                    <Input
                      placeholder="Your name"
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm((p) => ({ ...p, name: e.target.value }))
                      }
                      disabled={isSendingEmail}
                      required
                      className="bg-input border-border text-sm"
                    />
                    <Input
                      type="email"
                      placeholder="Your email"
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm((p) => ({ ...p, email: e.target.value }))
                      }
                      disabled={isSendingEmail}
                      required
                      className="bg-input border-border text-sm"
                    />
                    <Textarea
                      placeholder="Hi Subodh, I'd love to talk about..."
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm((p) => ({ ...p, message: e.target.value }))
                      }
                      disabled={isSendingEmail}
                      required
                      rows={5}
                      className="bg-input border-border text-sm resize-none"
                    />
                    <Button
                      type="submit"
                      disabled={isSendingEmail}
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Send className="mr-2 h-4 w-4" />
                      {isSendingEmail ? 'Sending...' : 'Send Message'}
                    </Button>
                  </form>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-border/60">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() =>
                        window.open(knowledge.profile.links.linkedin, '_blank', 'noopener,noreferrer')
                      }
                    >
                      <ExternalLink className="mr-1.5 h-3 w-3" />
                      LinkedIn
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() =>
                        window.open(knowledge.profile.resumeUrl, '_blank', 'noopener,noreferrer')
                      }
                    >
                      <ExternalLink className="mr-1.5 h-3 w-3" />
                      Resume PDF
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Floating Mini Avatar Launcher */}
      <button
        type="button"
        onClick={toggleChat}
        aria-label={isOpen ? 'Close assistant' : 'Open AI portfolio assistant'}
        className="group flex items-center gap-2.5 rounded-full bg-card/95 border border-primary/40 hover:border-primary shadow-xl hover:shadow-primary/25 pl-1.5 pr-4 py-1.5 backdrop-blur-md transition-all hover:scale-105"
      >
        <div className={`relative h-11 w-11 rounded-full overflow-hidden ${ringClass}`}>
          <img
            src={avatarBust}
            alt="Chat with Subodh AI"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="text-left hidden sm:block">
          <div className="text-xs font-semibold text-foreground leading-tight">
            {isOpen ? 'Hide Assistant' : 'Ask Subodh AI'}
          </div>
          <div className="text-[11px] text-muted-foreground leading-tight">
            {isOpen ? 'Press to minimize' : 'Projects & Contact'}
          </div>
        </div>
      </button>
    </div>
  );
};

export default PortfolioChatbot;
