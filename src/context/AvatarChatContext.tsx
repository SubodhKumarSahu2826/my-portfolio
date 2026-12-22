import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export type AvatarState = 'idle' | 'thinking' | 'talking';
export type DrawerTab = 'chat' | 'contact';

interface AvatarChatContextValue {
  isOpen: boolean;
  avatarState: AvatarState;
  activeTab: DrawerTab;
  queuedPrompt: string | null;
  openChat: (prompt?: string) => void;
  openContact: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  setActiveTab: (tab: DrawerTab) => void;
  setAvatarState: (state: AvatarState) => void;
  clearQueuedPrompt: () => void;
}

const AvatarChatContext = createContext<AvatarChatContextValue | null>(null);

export const AvatarChatProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [avatarState, setAvatarState] = useState<AvatarState>('idle');
  const [activeTab, setActiveTab] = useState<DrawerTab>('chat');
  const [queuedPrompt, setQueuedPrompt] = useState<string | null>(null);

  const openChat = useCallback((prompt?: string) => {
    setActiveTab('chat');
    setIsOpen(true);
    if (prompt) setQueuedPrompt(prompt);
  }, []);

  const openContact = useCallback(() => {
    setActiveTab('contact');
    setIsOpen(true);
  }, []);

  const closeChat = useCallback(() => setIsOpen(false), []);
  const toggleChat = useCallback(() => setIsOpen((prev) => !prev), []);
  const clearQueuedPrompt = useCallback(() => setQueuedPrompt(null), []);

  return (
    <AvatarChatContext.Provider
      value={{
        isOpen,
        avatarState,
        activeTab,
        queuedPrompt,
        openChat,
        openContact,
        closeChat,
        toggleChat,
        setActiveTab,
        setAvatarState,
        clearQueuedPrompt,
      }}
    >
      {children}
    </AvatarChatContext.Provider>
  );
};

export function useAvatarChat() {
  const ctx = useContext(AvatarChatContext);
  if (!ctx) {
    throw new Error('useAvatarChat must be used within AvatarChatProvider');
  }
  return ctx;
}
