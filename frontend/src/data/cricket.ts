import { ChatKind, Message, ThemeName } from '@/types/cricket';

export const themeOrder: ThemeName[] = ['mint', 'rose', 'dawn'];

export const players = [
  { rank: 1, name: 'R. Sharma', score: 89 },
  { rank: 2, name: 'S. Gill', score: 72 },
  { rank: 3, name: 'V. Kohli', score: 64 },
  { rank: 4, name: 'S. Iyer', score: 41 },
  { rank: 5, name: 'H. Pandya', score: 33 },
  { rank: 6, name: 'R. Jadeja', score: 28 },
  { rank: 7, name: 'K. Rahul', score: 21 },
  { rank: 8, name: 'M. Siraj', score: 12 },
];

export const commentary = '18.2 · FOUR! Beautifully driven through the covers.';

export const initialChat: Message[] = [
  { role: 'fan', text: 'Fan: What a beautiful cover drive!' },
  { role: 'fan', text: 'Fan: India looking strong here.' },
];

export const initialAsk: Message[] = [
  { role: 'fan', text: 'Ask about the score, players or overs.' },
];

export const simulatedAnswer: Record<ChatKind, string> = {
  chat: 'Krikbuzz: India are looking strong after that boundary.',
  ask: 'Krikbuzz AI: India needs 1 run rate from here. The target is 187.',
};
