import { useState, type FormEvent } from 'react';
import { Maximize2, MessageCircle, Send, Sparkles } from 'lucide-react';
import type { ChatKind, Message } from '@/types/cricket';
import { useMediaQuery } from 'react-responsive';
import { LoginGate } from './LoginGate';

type ConversationCardProps = {
  kind: ChatKind;
  messages: Message[];
  value: string;
  quota?: { left: number; startedAt: number }
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>, kind: ChatKind) => void;
  onExpand?: () => void;
  onLogin?: () => void;
  expanded?: boolean;
};

function QuotaRing({ left, startedAt }: { left: number; startedAt: number }) {
  // negative delay resumes the animation if the card is opened mid-window
  const [delay] = useState(() => (startedAt ? startedAt - Date.now() : 0));
  return (
    <div className="timer-badge" aria-label={`${left} messages left`}>
      <svg viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="16" />
        {startedAt > 0 && <circle className="quota-progress" cx="18" cy="18" r="16" pathLength="100" style={{ animationDelay: `${delay}ms` }} />}
      </svg>
      <span>{left}</span>
    </div>
  );
}

export function ConversationCard({ kind, messages, value, quota, onChange, onSubmit, onExpand, onLogin, expanded = false }: ConversationCardProps) {
  const isChat = kind === 'chat';
  const isMobile = useMediaQuery({ maxWidth: 759 });

  return (
    <section className={`glass-panel conversation-card ${expanded ? 'expanded' : ''}`}>
      <div className="panel-heading">
        <div>{isChat ? <MessageCircle size={15} /> : <Sparkles size={15} />} {isChat ? 'Live Chat' : 'Ask Match'}</div>
        {(!expanded && isMobile) && <button className="expand-button" type="button" aria-label={`Expand ${isChat ? 'live chat' : 'ask match'}`} onClick={onExpand}><Maximize2 size={15} /></button>}
      </div>
      <div className="message-list">
        {messages.map((message, index) => <div className={`message-bubble ${message.role}`} key={`${message.text}-${index}`}>{message.text}</div>)}
      </div>
      <form className="composer" onSubmit={(event) => onSubmit(event, kind)}>
        {quota && <QuotaRing key={quota.startedAt} {...quota} />}
        <input disabled={quota?.left === 0} value={value} onChange={(event) => onChange(event.target.value)} placeholder={isChat ? 'Message...' : 'Ask...'} aria-label={isChat ? 'Chat message' : 'Match question'} />
        <button disabled={quota?.left === 0} className="send-button" type="submit" aria-label={`Send ${isChat ? 'message' : 'question'}`}><Send size={14} /></button>
      </form>
      {onLogin && <LoginGate text={`Log in to ${kind}`} onClick={onLogin} />}
    </section>
  );
}