import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './TimeSlotsPopup.css';

/* 30-minute intervals: 12:00, 12:30, 01:00, ..., 11:30 — 24 slots, 6 rows × 4 cols */
function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let h = 0; h < 12; h++) {
    const displayHour = h === 0 ? 12 : h;
    const hh = String(displayHour).padStart(2, '0');
    slots.push(`${hh}:00`);
    slots.push(`${hh}:30`);
  }
  return slots;
}

function parseTime(value: string): { hour: number; minute: number } | null {
  const m = value.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const hour = parseInt(m[1], 10);
  const minute = parseInt(m[2], 10);
  if (hour < 1 || hour > 12 || minute < 0 || minute > 59) return null;
  return { hour, minute };
}

function formatTime(hour: number, minute: number): string {
  const h = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${String(h).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

type Props = {
  value: string;
  period: 'AM' | 'PM';
  onChange: (time: string, period: 'AM' | 'PM') => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
};

export function TimeSlotsPopup({ value, period, onChange, onClose, anchorRef }: Props) {
  const popupRef = useRef<HTMLDivElement>(null);

  const parsed = parseTime(value);
  const initialTime = parsed ? formatTime(parsed.hour, parsed.minute) : '12:00';
  const [periodState, setPeriodState] = useState<'AM' | 'PM'>(period);
  const [pendingTime, setPendingTime] = useState(initialTime);

  useEffect(() => {
    const p = parseTime(value);
    if (p) {
      setPendingTime(formatTime(p.hour, p.minute));
    }
    setPeriodState(period);
  }, [value, period]);

  const slots = generateTimeSlots();

  const handleSlotClick = (slot: string) => {
    setPendingTime(slot);
  };

  const handleOk = () => {
    onChange(pendingTime, periodState);
    onClose();
  };

  const handleCancel = () => {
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

  const [position, setPosition] = useState<{ right: number; bottom: number } | null>(null);
  useEffect(() => {
    if (anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPosition({
        right: window.innerWidth - rect.right,
        bottom: window.innerHeight - rect.top + 4,
      });
    }
  }, []);

  const popup = (
    <div
      ref={popupRef}
      className="time-slots-popup"
      style={
        position
          ? { position: 'fixed' as const, right: position.right, bottom: position.bottom }
          : { position: 'fixed' as const, visibility: 'hidden' }
      }
      role="dialog"
      aria-label="Choose time"
    >
      <div className="time-slots-header">
        <h3 className="time-slots-title">Time slots</h3>
        <div className="time-slots-period-toggle">
          <button
            type="button"
            className={`time-slots-period-btn ${periodState === 'AM' ? 'time-slots-period-btn--selected' : ''}`}
            onClick={() => setPeriodState('AM')}
          >
            AM
          </button>
          <button
            type="button"
            className={`time-slots-period-btn ${periodState === 'PM' ? 'time-slots-period-btn--selected' : ''}`}
            onClick={() => setPeriodState('PM')}
          >
            PM
          </button>
        </div>
      </div>
      <div className="time-slots-grid">
        {slots.map((slot) => (
          <button
            key={slot}
            type="button"
            className={`time-slot ${pendingTime === slot ? 'time-slot--selected' : ''}`}
            onClick={() => handleSlotClick(slot)}
          >
            {slot}
          </button>
        ))}
      </div>
      <div className="time-slots-footer">
        <button type="button" className="time-slots-btn-cancel" onClick={handleCancel}>
          CANCEL
        </button>
        <button type="button" className="time-slots-btn-ok" onClick={handleOk}>
          OK
        </button>
      </div>
    </div>
  );

  return createPortal(popup, document.body);
}
