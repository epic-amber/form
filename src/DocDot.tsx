import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './DocDot.css';

const HOVER_DELAY = 150;

type Props = {
  title: string;
  content: string;
  position?: 'inline' | 'corner';
  cornerOffsetRight?: number;
  zIndex?: number;
};

export function DocDot({ title, content, position = 'inline', cornerOffsetRight, zIndex }: Props) {
  const [open, setOpen] = useState(false);
  const [popupCoords, setPopupCoords] = useState<{ right: number; bottom: number } | null>(null);
  const dotRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => setOpen(false), HOVER_DELAY);
  };

  useEffect(() => {
    if (open && dotRef.current) {
      const rect = dotRef.current.getBoundingClientRect();
      setPopupCoords({
        right: window.innerWidth - rect.right,
        bottom: window.innerHeight - rect.top + 8,
      });
    } else {
      setPopupCoords(null);
    }
  }, [open]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  const popup = open && popupCoords && (
    <div
      ref={popupRef}
      className="doc-dot-popup"
      style={{
        position: 'fixed',
        right: popupCoords.right,
        bottom: popupCoords.bottom,
        ...(zIndex != null && { zIndex }),
      }}
      role="tooltip"
      onMouseEnter={() => {
        clearCloseTimer();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      <div className="doc-dot-popup-title">{title}</div>
      <div className="doc-dot-popup-content">{content}</div>
    </div>
  );

  return (
    <span
      className={`doc-dot-wrap ${position === 'corner' ? 'doc-dot-wrap--corner' : ''}`}
      style={position === 'corner' && cornerOffsetRight != null ? { right: cornerOffsetRight } : undefined}
    >
      <button
        ref={dotRef}
        type="button"
        className="doc-dot"
        onMouseEnter={() => {
          clearCloseTimer();
          setOpen(true);
        }}
        onMouseLeave={scheduleClose}
        aria-label={`Documentation: ${title}`}
      />
      {popup && createPortal(popup, document.body)}
    </span>
  );
}
