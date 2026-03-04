import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './CommandExpandPopup.css';
import { DocDot } from './DocDot';

const COMMAND_POPUP_DOC =
  'Modal with enlarged command input field. OK saves changes to the main form. CANCEL, click on overlay, or Escape close without saving.';

function CloseIcon() {
  return (
    <img src="/icons/close.svg" alt="" width={24} height={24} className="close-icon" />
  );
}

type Props = {
  value: string;
  onSave: (value: string) => void;
  onClose: () => void;
};

export function CommandExpandPopup({ value, onSave, onClose }: Props) {
  const popupRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState(value);

  const handleOk = () => {
    onSave(draft);
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const popup = (
    <div className="command-expand-overlay" onClick={handleCancel} role="presentation">
      <div
        ref={popupRef}
        className="command-expand-popup"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Expand command input"
      >
        <div className="command-expand-header">
          <h3 className="command-expand-title">Command</h3>
          <DocDot title="Command" content={COMMAND_POPUP_DOC} position="corner" cornerOffsetRight={44} zIndex={2100} />
          <button type="button" className="close-btn" onClick={handleCancel} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="command-expand-body">
          <textarea
            className="command-expand-textarea"
            placeholder="Enter a command"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
          />
        </div>
        <div className="command-expand-footer">
          <button type="button" className="btn-reset" onClick={handleCancel}>
            CANCEL
          </button>
          <button type="button" className="btn-send" onClick={handleOk}>
            SAVE
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(popup, document.body);
}
