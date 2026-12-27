import type { FormEventHandler } from 'react';
import { ArrowRight, UserRound, X } from 'lucide-react';

type AuthModalProps = {
  mode: 'login' | 'signup';
  error: string;
  onClose: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onSwitch: () => void;
};

export function AuthModal({ mode, error, onClose, onSubmit, onSwitch }: AuthModalProps) {
  return (
    <div className="overlay" role="presentation" onClick={(event) => event.currentTarget === event.target && onClose()}>
      <div className="modal-card auth-modal">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close account dialog"><X size={18} /></button>
        <div className="modal-eyebrow"><UserRound size={15} /> Krikbuzz account</div>
        <h2>{mode === 'login' ? 'Welcome back.' : 'Join the match.'}</h2>
        <p className="modal-copy">Use a demo account to personalize your matchday.</p>
        <form onSubmit={onSubmit} className="auth-form">
          {mode === 'signup' && <label>Name<input name="name" type="text" placeholder="Your name" /></label>}
          <label>Email<input name="email" type="email" placeholder="you@example.com" /></label>
          <label>Password<input name="password" type="password" placeholder="••••••••" /></label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" type="submit">{mode === 'login' ? 'Log in' : 'Create demo account'} <ArrowRight size={16} /></button>
        </form>
        <button className="switch-auth" type="button" onClick={onSwitch}>
          {mode === 'login' ? 'New to Krikbuzz? Sign up' : 'Already have an account? Log in'}
        </button>
      </div>
    </div>
  );
}
