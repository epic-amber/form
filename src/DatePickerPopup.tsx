import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './DatePickerPopup.css';
import { DocDot } from './DocDot';

const CALENDAR_DOC =
  'Date picker calendar. Month navigation — left and right buttons. Click a day to select. OK applies and closes. CANCEL or click outside — close without changes. 5-week grid, days from adjacent months shown in gray.';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function parseDateDDMMYYYY(str: string): Date | null {
  const m = str.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!m) return null;
  const d = parseInt(m[1], 10);
  const month = parseInt(m[2], 10) - 1;
  const year = parseInt(m[3], 10);
  if (month < 0 || month > 11 || d < 1 || d > 31) return null;
  const date = new Date(year, month, d);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== d) return null;
  return date;
}

function formatDDMMYYYY(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
}

function getCalendarDays(year: number, month: number): { date: Date; isCurrentMonth: boolean }[] {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startDow = first.getDay();
  const daysInMonth = last.getDate();
  const result: { date: Date; isCurrentMonth: boolean }[] = [];

  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const prevLast = new Date(prevYear, prevMonth + 1, 0);
  const prevDays = prevLast.getDate();

  for (let i = 0; i < startDow; i++) {
    const d = prevDays - startDow + i + 1;
    result.push({ date: new Date(prevYear, prevMonth, d), isCurrentMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    result.push({ date: new Date(year, month, d), isCurrentMonth: true });
  }
  const remaining = Math.max(0, 35 - result.length); /* 5 weeks instead of 6 */
  for (let d = 1; d <= remaining; d++) {
    result.push({ date: new Date(year, month + 1, d), isCurrentMonth: false });
  }
  return result.slice(0, 35);
}

type Props = {
  value: string;
  onChange: (date: string) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
};

export function DatePickerPopup({ value, onChange, onClose, anchorRef }: Props) {
  const popupRef = useRef<HTMLDivElement>(null);

  const parsed = parseDateDDMMYYYY(value);
  const initialDate = parsed && !isNaN(parsed.getTime()) ? parsed : new Date();

  const [pendingDate, setPendingDate] = useState(initialDate);
  const [viewState, setViewState] = useState({
    year: initialDate.getFullYear(),
    month: initialDate.getMonth(),
  });

  useEffect(() => {
    const p = parseDateDDMMYYYY(value);
    if (p && !isNaN(p.getTime())) {
      setPendingDate(p);
      setViewState({ year: p.getFullYear(), month: p.getMonth() });
    }
  }, [value]);

  const prevMonth = () => {
    setViewState((s) =>
      s.month === 0 ? { year: s.year - 1, month: 11 } : { year: s.year, month: s.month - 1 }
    );
  };
  const nextMonth = () => {
    setViewState((s) =>
      s.month === 11 ? { year: s.year + 1, month: 0 } : { year: s.year, month: s.month + 1 }
    );
  };

  const days = getCalendarDays(viewState.year, viewState.month);

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  const handleDayClick = (d: Date) => {
    setPendingDate(d);
  };

  const handleOk = () => {
    onChange(formatDDMMYYYY(pendingDate));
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
        bottom: window.innerHeight - rect.top + 20,
      });
    }
  }, []);

  const popup = (
    <div
      ref={popupRef}
      className="date-picker-popup"
      style={
        position
          ? { position: 'fixed' as const, right: position.right, bottom: position.bottom }
          : { position: 'fixed' as const, visibility: 'hidden' }
      }
      role="dialog"
      aria-label="Choose date"
    >
      <div className="date-picker-header">
        <button type="button" className="date-picker-nav-btn" onClick={prevMonth} aria-label="Previous month">
          <ChevronLeftIcon />
        </button>
        <div className="date-picker-month">
          {MONTHS[viewState.month]} {viewState.year}
        </div>
        <button type="button" className="date-picker-nav-btn" onClick={nextMonth} aria-label="Next month">
          <ChevronRightIcon />
        </button>
        <DocDot title="Calendar" content={CALENDAR_DOC} position="corner" />
      </div>
      <div className="date-picker-body">
        {WEEKDAYS.map((w) => (
          <div key={w} className="date-picker-weekday">
            {w}
          </div>
        ))}
        {days.map(({ date, isCurrentMonth }, i) => (
          <button
            key={i}
            type="button"
            className={`date-picker-day ${isSameDay(date, pendingDate) ? 'date-picker-day--selected' : ''} ${!isCurrentMonth ? 'date-picker-day--other' : ''}`}
            onClick={() => handleDayClick(date)}
          >
            {date.getDate()}
          </button>
        ))}
      </div>
      <div className="date-picker-footer">
        <button type="button" className="date-picker-btn-cancel" onClick={handleCancel}>
          CANCEL
        </button>
        <button type="button" className="date-picker-btn-ok" onClick={handleOk}>
          OK
        </button>
      </div>
    </div>
  );

  return createPortal(popup, document.body);
}

function ChevronLeftIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
    </svg>
  );
}
