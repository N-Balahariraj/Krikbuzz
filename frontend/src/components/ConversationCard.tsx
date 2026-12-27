import type { FormEvent } from 'react';
import { Maximize2, MessageCircle, Send, Sparkles, Timer } from 'lucide-react';
import type { ChatKind, Message } from '@/types/cricket';
import { useMediaQuery } from 'react-responsive';

type ConversationCardProps = {
  kind: ChatKind;
  messages: Message[];
  value: string;
  seconds: number;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>, kind: ChatKind) => void;
  onExpand?: () => void;
  expanded?: boolean;
};

export function ConversationCard({ kind, messages, value, seconds, onChange, onSubmit, onExpand, expanded = false }: ConversationCardProps) {
  const isChat = kind === 'chat';
  const isMobile = useMediaQuery({maxWidth: 759});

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
        <div className="timer-badge"><Timer size={13} /><span>{seconds}</span></div>
        <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={isChat ? 'Message...' : 'Ask...'} aria-label={isChat ? 'Chat message' : 'Match question'} />
        <button className="send-button" type="submit" aria-label={`Send ${isChat ? 'message' : 'question'}`}><Send size={14} /></button>
      </form>
    </section>
  );
}
