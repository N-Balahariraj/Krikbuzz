import { useState, useEffect, type FormEvent } from 'react';
import { api, getUser } from '@/api';
import type { Chat, ChatKind, Message } from '@/types/cricket';

export function useConversations(chats: Chat[], isAuthenticated: boolean) {
  const [chatInput, setChatInput] = useState('');
  const [askInput, setAskInput] = useState('');
  const [asked, setAsked] = useState<Message[]>([]);
  const [chatError, setChatError] = useState('');
  const [busy, setBusy] = useState(false);
  const [quota, setQuota] = useState({ used: 0, startedAt: 0 });

  // One 10s timer per window; when it ends, the quota is full again
    useEffect(() => {
    if (!quota.startedAt) return;
    const timer = window.setTimeout(() => {
        setQuota({ used: 0, startedAt: 0 });
        setChatError('');
    }, 10_000);
    return () => window.clearTimeout(timer);
    }, [quota.startedAt]);

  const me = getUser()?.id;
  const chatMessages: Message[] = chats.map((c) =>
    c.user_id === me ? { role: 'you', text: `You: ${c.chat}` } : { role: 'fan', text: `${c.name}: ${c.chat}` });
    if (chatError) chatMessages.push({ role: 'krikbuzz', text: chatError });

    const askMessages: Message[] = asked.length ? asked : [{ role: 'fan', text: 'Ask about the score or overs.' }];

  const sendChat = async () => {
    const text = chatInput.trim();
    if (!text) return;
    if (!isAuthenticated) return;
    if (quota.used >= 5) return;
    // only the first message of a window sets the start time
    setQuota((q) => ({ used: q.used + 1, startedAt: q.startedAt || Date.now() }));
    setChatError('');
    try {
      await api('/api/matches/demo/chat', { text });
      setChatInput('');   // on failure the text stays, so it can be edited
    } 
    catch (error) {
      setChatError((error as Error).message);   // 422 abusive, 429 too fast
    }
  };

  const sendAsk = async () => {
    const question = askInput.trim();
    if (!question || busy) return;   // one question at a time
    const reply = (text: string) => setAsked((prev) => [...prev, { role: 'krikbuzz', text }]);
    if (!isAuthenticated) return;
    setAsked((prev) => [...prev, { role: 'you', text: `You: ${question}` }]);
    setAskInput('');
    setBusy(true);
    try {
      const { answer } = await api<{ answer: string }>('/api/matches/demo/ask', { question });
      reply(answer);
    } catch (error) {
      reply((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>, kind: ChatKind) => {
    event.preventDefault();
    if (kind === 'chat') sendChat();
    else sendAsk();
  };

  return { chatQuota: { left: 5 - quota.used, startedAt: quota.startedAt }, chatMessages, askMessages, chatInput, askInput, setChatInput, setAskInput, onSubmit };
}