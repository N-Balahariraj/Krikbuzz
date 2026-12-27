import type { ReactNode } from 'react';
import { X } from 'lucide-react';

type MobilePanelModalProps = {
  onClose: () => void;
  children: ReactNode;
};

export function MobilePanelModal({ onClose, children }: MobilePanelModalProps) {
  return (
    <div className="overlay mobile-panel-overlay" role="presentation" onClick={(event) => event.currentTarget === event.target && onClose()}>
      <div className="modal-card mobile-panel">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close expanded panel"><X size={18} /></button>
        {children}
      </div>
    </div>
  );
}
