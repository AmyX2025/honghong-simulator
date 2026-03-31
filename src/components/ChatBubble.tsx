import type { ChatMessage } from '../services/types';

interface ChatBubbleProps {
  message: ChatMessage;
  parentRole: 'mom' | 'dad';
}

function ParentAvatar({ role }: { role: 'mom' | 'dad' }) {
  const hairColor = role === 'mom' ? '#5C3D2E' : '#3D2E1E';
  const skinColor = '#F2C9A3';
  return (
    <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0">
      <circle cx="20" cy="20" r="18" fill={skinColor} />
      {role === 'mom' ? (
        <>
          <ellipse cx="20" cy="12" rx="14" ry="10" fill={hairColor} />
          <ellipse cx="10" cy="20" rx="4" ry="8" fill={hairColor} />
          <ellipse cx="30" cy="20" rx="4" ry="8" fill={hairColor} />
        </>
      ) : (
        <path d="M6 18 Q6 8 20 8 Q34 8 34 18" fill={hairColor} />
      )}
      <circle cx="15" cy="22" r="1.8" fill="#5C3D2E" />
      <circle cx="25" cy="22" r="1.8" fill="#5C3D2E" />
      <path d="M16 28 Q20 31 24 28" fill="none" stroke="#C4553A" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ChildAvatar() {
  return (
    <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0">
      <circle cx="20" cy="20" r="18" fill="#F2C9A3" />
      <ellipse cx="20" cy="11" rx="12" ry="9" fill="#5C3D2E" />
      <circle cx="15" cy="22" r="2" fill="#5C3D2E" />
      <circle cx="25" cy="22" r="2" fill="#5C3D2E" />
      <circle cx="12" cy="26" r="3" fill="#E8947A" opacity="0.35" />
      <circle cx="28" cy="26" r="3" fill="#E8947A" opacity="0.35" />
      <path d="M17 28 Q20 30 23 28" fill="none" stroke="#C4553A" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function ChatBubble({ message, parentRole }: ChatBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`chat-enter flex gap-2.5 mb-5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div className={`mt-1 rounded-full p-0.5 ${
        isUser ? 'bg-sky-soft/40' : 'bg-coral-light/40'
      }`}>
        {isUser ? <ChildAvatar /> : <ParentAvatar role={parentRole} />}
      </div>
      <div className={`max-w-[78%] px-4 py-3 text-[15px] leading-relaxed ${
        isUser
          ? 'bg-sky-light/80 text-brown rounded-[18px] rounded-tr-[4px] border border-sky-soft/30'
          : 'paper-card rounded-[18px] rounded-tl-[4px] text-brown'
      }`}>
        {message.content}
      </div>
    </div>
  );
}

export function TypingIndicator({ parentRole }: { parentRole: 'mom' | 'dad' }) {
  return (
    <div className="chat-enter flex gap-2.5 mb-5 flex-row">
      <div className="mt-1 rounded-full p-0.5 bg-coral-light/40">
        <ParentAvatar role={parentRole} />
      </div>
      <div className="paper-card rounded-[18px] rounded-tl-[4px] px-5 py-3.5 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-coral typing-dot-new" />
        <div className="w-2 h-2 rounded-full bg-coral typing-dot-new" />
        <div className="w-2 h-2 rounded-full bg-coral typing-dot-new" />
      </div>
    </div>
  );
}
