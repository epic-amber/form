import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './TimezonePopup.css';

/* Common timezones: label (display), value (stored), context (region/city) */
const TIMEZONES: { value: string; label: string; context: string }[] = [
  { value: '(GMT -12:00) IDLW', label: '(GMT -12:00) IDLW', context: 'International Date Line West' },
  { value: '(GMT -11:00) SST', label: '(GMT -11:00) SST', context: 'Samoa, Midway Island' },
  { value: '(GMT -10:00) HST', label: '(GMT -10:00) HST', context: 'Hawaii' },
  { value: '(GMT -9:00) AKST', label: '(GMT -9:00) AKST', context: 'Alaska' },
  { value: '(GMT -8:00) PST', label: '(GMT -8:00) PST', context: 'Pacific Time (Los Angeles)' },
  { value: '(GMT -7:00) MST', label: '(GMT -7:00) MST', context: 'Mountain Time (Denver, Phoenix)' },
  { value: '(GMT -6:00) CST', label: '(GMT -6:00) CST', context: 'Central Time (Chicago, Mexico City)' },
  { value: '(GMT -5:00) EST', label: '(GMT -5:00) EST', context: 'Eastern Time (New York)' },
  { value: '(GMT -4:00) AST', label: '(GMT -4:00) AST', context: 'Atlantic Time (Caracas)' },
  { value: '(GMT -3:00) BRT', label: '(GMT -3:00) BRT', context: 'Brasília, Buenos Aires' },
  { value: '(GMT -2:00) FNT', label: '(GMT -2:00) FNT', context: 'Mid-Atlantic' },
  { value: '(GMT -1:00) AZOT', label: '(GMT -1:00) AZOT', context: 'Azores, Cape Verde' },
  { value: '(GMT +0:00) GMT', label: '(GMT +0:00) GMT', context: 'London, Dublin' },
  { value: '(GMT +1:00) CET', label: '(GMT +1:00) CET', context: 'Central Europe (Berlin, Paris)' },
  { value: '(GMT +2:00) EET', label: '(GMT +2:00) EET', context: 'Eastern Europe (Kyiv, Athens)' },
  { value: '(GMT +3:00) MSK', label: '(GMT +3:00) MSK', context: 'Moscow, Istanbul' },
  { value: '(GMT +4:00) GST', label: '(GMT +4:00) GST', context: 'Dubai, Baku' },
  { value: '(GMT +5:00) PKT', label: '(GMT +5:00) PKT', context: 'Pakistan, Uzbekistan' },
  { value: '(GMT +5:30) IST', label: '(GMT +5:30) IST', context: 'India (Mumbai, Delhi)' },
  { value: '(GMT +6:00) BST', label: '(GMT +6:00) BST', context: 'Bangladesh, Almaty' },
  { value: '(GMT +7:00) ICT', label: '(GMT +7:00) ICT', context: 'Bangkok, Jakarta' },
  { value: '(GMT +8:00) CST', label: '(GMT +8:00) CST', context: 'China, Singapore' },
  { value: '(GMT +9:00) JST', label: '(GMT +9:00) JST', context: 'Japan, Korea' },
  { value: '(GMT +10:00) AEST', label: '(GMT +10:00) AEST', context: 'Sydney, Melbourne' },
  { value: '(GMT +11:00) SBT', label: '(GMT +11:00) SBT', context: 'Solomon Islands' },
  { value: '(GMT +12:00) NZST', label: '(GMT +12:00) NZST', context: 'New Zealand, Fiji' },
];

type Props = {
  value: string;
  onChange: (timezone: string) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
};

export function TimezonePopup({ value, onChange, onClose, anchorRef }: Props) {
  const popupRef = useRef<HTMLDivElement>(null);

  const handleSelect = (tz: (typeof TIMEZONES)[0]) => {
    onChange(tz.value);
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
      className="timezone-popup"
      style={
        position
          ? { position: 'fixed' as const, top: position.top, left: position.left, width: position.width }
          : { position: 'fixed' as const, visibility: 'hidden' }
      }
      role="listbox"
      aria-label="Choose timezone"
    >
      <div className="timezone-popup-list">
        {TIMEZONES.map((tz) => (
          <button
            key={tz.value}
            type="button"
            role="option"
            aria-selected={value === tz.value}
            className={`timezone-popup-item ${value === tz.value ? 'timezone-popup-item--selected' : ''}`}
            onClick={() => handleSelect(tz)}
          >
            <span className="timezone-popup-item-label">{tz.label}</span>
            <span className="timezone-popup-item-context">{tz.context}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return createPortal(popup, document.body);
}
