import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './ScheduleTypePopup.css';

const OPTIONS = [
  { value: 'send_now', label: 'Send now' },
  { value: 'scheduled', label: 'Scheduled time' },
] as const;

type ScheduleType = (typeof OPTIONS)[number]['value'];

type Props = {
  value: ScheduleType;
  onChange: (value: ScheduleType) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
};

export function ScheduleTypePopup({ value, onChange, onClose, anchorRef }: Props) {
  const popupRef = useRef<HTMLDivElement>(null);

  const handleSelect = (opt: (typeof OPTIONS)[number]) => {
    onChange(opt.value);
    onClose();
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose, anchorRef]);

  const [position, setPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  useEffect(() => {
    if (anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom - 2,
        left: rect.left,
        width: rect.width,
      });
    }
  }, []);

  const popup = (
    <div
      ref={popupRef}
      className="schedule-type-popup"
      style={
        position
          ? { position: 'fixed' as const, top: position.top, left: position.left, width: position.width }
          : { position: 'fixed' as const, visibility: 'hidden' }
      }
      role="listbox"
      aria-label="Schedule type"
    >
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="option"
          aria-selected={value === opt.value}
          className={`schedule-type-popup-item ${value === opt.value ? 'schedule-type-popup-item--selected' : ''}`}
          onClick={() => handleSelect(opt)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );

  return createPortal(popup, document.body);
}
