export function LoginGate({ text, onClick }: { text: string; onClick: () => void }) {
  return <button type="button" className="login-gate" onClick={onClick}>{text}</button>;
}