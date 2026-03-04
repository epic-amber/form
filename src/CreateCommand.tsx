import { useState, useMemo, useRef, useEffect } from 'react';
import './CreateCommand.css';
import { DatePickerPopup } from './DatePickerPopup';
import { TimezonePopup } from './TimezonePopup';
import { ScheduleTypePopup } from './ScheduleTypePopup';
import { CommandExpandPopup } from './CommandExpandPopup';
import { DocDot } from './DocDot';

const DOCS = {
  command:
    'Text field for entering a command. Placeholder «Enter a command». Expand button on the right — click opens a modal with a larger field. OK saves, CANCEL/Escape close without saving. On RESET the field is cleared.',
  scheduleType:
    'Dropdown selector: Send now (immediate) or Scheduled time. With Send now only this field is shown. With Scheduled time — timezone, date, and time.',
  timezone: 'Timezone selector field. Visible only when Scheduled time is selected.',
  date:
    'Date field DD.MM.YYYY. Click opens the calendar. On first show and RESET — today\'s date. Placeholder when empty. Visible only when Scheduled time is selected.',
  time:
    'Time field with manual input. 12-hour (with AM/PM) or 24-hour. On first show and RESET — current time. With 24-hour format the AM/PM chip is hidden. Visible only when Scheduled time is selected.',
  reset:
    'Resets the form: Command cleared, schedule type → Send now, date → today, time → current time, all popups close.',
};

type Device = { id: string; name: string };
type Group = { id: string; name: string; count: number; color: string; devices: Device[] };

const createDevices = (groupId: string, baseName: string, count: number): Device[] =>
  Array.from({ length: Math.min(count, 6) }, (_, i) => ({
    id: `${groupId}-device-${i}`,
    name: `${baseName} ${i + 1}`,
  }));

const deviceGroups: Group[] = [
  { id: 'teltonika', name: 'Teltonika', count: 15, color: 'blue', devices: createDevices('teltonika', 'Teltonika', 15) },
  { id: 'meitrack', name: 'Meitrack', count: 87, color: 'yellow', devices: createDevices('meitrack', 'Meitrack', 87) },
  { id: 'queclink', name: 'Queclink', count: 145, color: 'red', devices: createDevices('queclink', 'Queclink', 145) },
  { id: 'navixy', name: 'Navixy', count: 32, color: 'blue', devices: createDevices('navixy', 'Navixy', 32) },
  { id: 'galileo', name: 'Galileo', count: 56, color: 'yellow', devices: createDevices('galileo', 'Galileo', 56) },
  { id: 'nogroup', name: 'No group', count: 127, color: 'red', devices: createDevices('nogroup', 'Device', 127) },
];

function SearchIcon() {
  return (
    <svg className="search-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" fill="currentColor"/>
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg className="expand-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 10l5 5 5-5H7z" fill="currentColor"/>
    </svg>
  );
}

function DropdownIcon() {
  return (
    <svg className="dropdown-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 10l5 5 5-5H7z" fill="currentColor"/>
    </svg>
  );
}

function CloseIcon() {
  return (
    <img src="/icons/close.svg" alt="" width={24} height={24} className="close-icon" />
  );
}

function ExpandToFullIcon() {
  return (
    <svg className="expand-to-full-icon" viewBox="0 -960 960 960" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M240-240v-240h72v168h168v72H240Zm408-240v-168H480v-72h240v240h-72Z" fill="currentColor"/>
    </svg>
  );
}

function Checkbox({
  checked,
  indeterminate,
  onChange,
  onClick,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  onClick?: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      type="button"
      className="group-checkbox"
      onClick={(e) => {
        onClick?.(e);
        onChange();
      }}
      aria-checked={indeterminate ? 'mixed' : checked}
      role="checkbox"
    >
      <img
        src={indeterminate || checked ? '/icons/check_box_filled.svg' : '/icons/check_box_default.svg'}
        alt=""
        width={18}
        height={18}
        style={indeterminate ? { opacity: 0.5 } : undefined}
      />
    </button>
  );
}

export function CreateCommand() {
  const [activeTab, setActiveTab] = useState<'all' | 'selected'>('all');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    teltonika: true,
    meitrack: false,
    queclink: false,
    navixy: false,
    galileo: false,
    nogroup: false,
  });
  const [selectedDeviceIds, setSelectedDeviceIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    deviceGroups[0].devices.forEach((d) => initial.add(d.id));
    return initial;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [command, setCommand] = useState('');
  const [scheduleType, setScheduleType] = useState<'send_now' | 'scheduled'>('send_now');
  const [timezone, setTimezone] = useState('(GMT +1:00) CET');
  const [date, setDate] = useState('02.03.2026');
  const [time, setTime] = useState('03:00');
  const [period, setPeriod] = useState<'AM' | 'PM'>('PM');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [timezoneOpen, setTimezoneOpen] = useState(false);
  const [scheduleTypeOpen, setScheduleTypeOpen] = useState(false);
  const [commandExpandOpen, setCommandExpandOpen] = useState(false);
  const dateInputRef = useRef<HTMLDivElement>(null);
  const timezoneInputRef = useRef<HTMLDivElement>(null);
  const scheduleTypeInputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scheduleType === 'send_now') {
      setCalendarOpen(false);
      setTimezoneOpen(false);
    }
  }, [scheduleType]);

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleDevice = (deviceId: string) => {
    setSelectedDeviceIds((prev) => {
      const next = new Set(prev);
      if (next.has(deviceId)) next.delete(deviceId);
      else next.add(deviceId);
      return next;
    });
  };

  const toggleGroupSelection = (groupId: string) => {
    const fullGroup = deviceGroups.find((g) => g.id === groupId)!;
    const allSelected = fullGroup.devices.every((d) => selectedDeviceIds.has(d.id));
    setSelectedDeviceIds((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        fullGroup.devices.forEach((d) => next.delete(d.id));
      } else {
        fullGroup.devices.forEach((d) => next.add(d.id));
      }
      return next;
    });
  };

  const selectedCount = selectedDeviceIds.size;
  const totalCount = deviceGroups.reduce((sum, g) => sum + g.count, 0);

  const filteredGroups = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    let groups = activeTab === 'all' ? deviceGroups : deviceGroups
      .map((group) => ({
        ...group,
        devices: group.devices.filter((d) => selectedDeviceIds.has(d.id)),
      }))
      .filter((group) => group.devices.length > 0);

    if (query) {
      groups = groups
        .map((group) => ({
          ...group,
          devices: group.name.toLowerCase().includes(query)
            ? group.devices
            : group.devices.filter((d) => d.name.toLowerCase().includes(query)),
        }))
        .filter((group) => group.devices.length > 0);
    }
    return groups;
  }, [activeTab, selectedDeviceIds, searchQuery]);

  const isGroupSelected = (groupId: string) => {
    const group = deviceGroups.find((g) => g.id === groupId)!;
    const selected = group.devices.filter((d) => selectedDeviceIds.has(d.id)).length;
    if (selected === 0) return false;
    if (selected === group.devices.length) return true;
    return 'indeterminate';
  };

  const handleReset = () => {
    setActiveTab('all');
    setExpandedGroups({
      teltonika: false,
      meitrack: false,
      queclink: false,
      navixy: false,
      galileo: false,
      nogroup: false,
    });
    setSelectedDeviceIds(new Set());
    setSearchQuery('');
    setCommand('');
    setScheduleType('send_now');
    setTimezone('(GMT +1:00) CET');
    setDate('02.03.2026');
    setTime('03:00');
    setPeriod('PM');
    setCalendarOpen(false);
    setTimezoneOpen(false);
    setScheduleTypeOpen(false);
    setCommandExpandOpen(false);
  };

  return (
    <div className="create-command-modal">
      <div className="create-command-header">
        <h2 className="create-command-title">Create command</h2>
        <button type="button" className="close-btn" aria-label="Close">
          <CloseIcon />
        </button>
      </div>

      <div className="content-container">
        <div className="tracker-groups">
          <h3 className="section-title">Select devices</h3>
          <div className="search-input">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search devices"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="groups-panel">
            <div className="tablist">
              <button
                type="button"
                className={`tab ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                ALL ({totalCount})
              </button>
              <button
                type="button"
                className={`tab ${activeTab === 'selected' ? 'active' : ''}`}
                onClick={() => setActiveTab('selected')}
              >
                SELECTED ({selectedCount})
              </button>
            </div>
            <div className="groups-list">
              {filteredGroups.length === 0 ? (
                <div className="groups-list-empty">
                  {activeTab === 'selected'
                    ? 'No devices selected'
                    : searchQuery
                      ? 'No devices match your search'
                      : 'No devices'}
                </div>
              ) : (
              filteredGroups.map((group) => (
                <div key={group.id}>
                  <div
                    className={`group-item ${expandedGroups[group.id] ? 'expanded' : 'collapsed'}`}
                  >
                    <div className={`group-color ${group.color}`} />
                    <Checkbox
                      checked={isGroupSelected(group.id) === true}
                      indeterminate={isGroupSelected(group.id) === 'indeterminate'}
                      onChange={() => toggleGroupSelection(group.id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="group-header">
                      <span>{group.name}</span>
                      <span>
                        ({activeTab === 'all' ? group.count : group.devices.length})
                      </span>
                    </div>
                    <div
                      className="expand-icon"
                      onClick={() => toggleGroup(group.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && toggleGroup(group.id)}
                    >
                      <ExpandIcon />
                    </div>
                  </div>
                  <div
                    className="group-items-expandable"
                    style={{
                      maxHeight: expandedGroups[group.id] ? `${group.devices.length * 48}px` : '0',
                    }}
                  >
                    {group.devices.map((device) => (
                      <div key={device.id} className="group-item sub-item">
                        <Checkbox
                          checked={selectedDeviceIds.has(device.id)}
                          onChange={() => toggleDevice(device.id)}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div className="group-header">{device.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
              )}
            </div>
          </div>
        </div>

        <div className="inputs-general">
          <div className="input-group">
            <h3 className="section-title">
              Command <DocDot title="Command" content={DOCS.command} />
            </h3>
            <div className="command-textarea-wrapper">
              <textarea
                className="command-textarea"
                placeholder="Enter a command"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
              />
              <button
                type="button"
                className="command-expand-btn"
                onClick={() => setCommandExpandOpen(true)}
                aria-label="Expand to larger input"
              >
                <ExpandToFullIcon />
              </button>
            </div>
          </div>

          <div className="input-group">
            <h3 className="section-title">Schedule</h3>
            <div className="schedule-inputs">
              <div className="doc-field">
                <div
                  ref={scheduleTypeInputRef}
                  className={`input-field schedule-type${scheduleTypeOpen ? ' schedule-type-open' : ''}`}
                  onClick={() => setScheduleTypeOpen(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setScheduleTypeOpen(true)}
              >
                <span style={{ flex: 1, color: 'var(--opacity-87)' }}>
                  {scheduleType === 'send_now' ? 'Send now' : 'Scheduled time'}
                </span>
                <DropdownIcon />
              </div>
                <DocDot title="Send now / Scheduled time" content={DOCS.scheduleType} position="corner" />
              </div>

              {scheduleType === 'scheduled' && (
                <>
              <div className="doc-field">
              <div
                ref={timezoneInputRef}
                className={`input-field timezone${timezoneOpen ? ' timezone-open' : ''}`}
                onClick={() => setTimezoneOpen(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setTimezoneOpen(true)}
              >
                <div className="timezone-content">
                  <img src="/icons/globe.svg" alt="" className="icon" />
                  <span style={{ fontFamily: 'var(--font-roboto)', fontSize: 16, lineHeight: '24px', letterSpacing: '0.08px', color: 'var(--black-high-80)' }}>
                    {timezone}
                  </span>
                </div>
                <DropdownIcon />
              </div>
                <DocDot title="Timezone" content={DOCS.timezone} position="corner" />
              </div>

              <div className="date-time-row">
                <div className="doc-field doc-field--date">
                <div
                  ref={dateInputRef}
                  className="date-input-wrapper"
                  onClick={() => setCalendarOpen(true)}
                >
                  <span className="date-input-calendar-btn" aria-hidden>
                    <img src="/icons/calendar.svg" alt="" className="icon" />
                  </span>
                  <input
                    type="text"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    placeholder="DD.MM.YYYY"
                  />
                </div>
                <DocDot title="Date" content={DOCS.date} position="corner" />
                </div>
                <div className="doc-field doc-field--time">
                <div className="time-input-wrapper">
                  <input
                    type="text"
                    className="time-value"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    placeholder="HH:MM"
                  />
                  <div
                    className="am-pm-chip"
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPeriod((p) => (p === 'AM' ? 'PM' : 'AM'));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        setPeriod((p) => (p === 'AM' ? 'PM' : 'AM'));
                      }
                    }}
                    aria-label={`${period}, click to toggle`}
                  >
                    <span>{period}</span>
                  </div>
                </div>
                <DocDot title="Time" content={DOCS.time} position="corner" />
                </div>
              </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {scheduleTypeOpen && (
        <ScheduleTypePopup
          value={scheduleType}
          onChange={setScheduleType}
          onClose={() => setScheduleTypeOpen(false)}
          anchorRef={scheduleTypeInputRef}
        />
      )}

      {calendarOpen && (
        <DatePickerPopup
          value={date}
          onChange={setDate}
          onClose={() => setCalendarOpen(false)}
          anchorRef={dateInputRef}
        />
      )}

      {timezoneOpen && (
        <TimezonePopup
          value={timezone}
          onChange={setTimezone}
          onClose={() => setTimezoneOpen(false)}
          anchorRef={timezoneInputRef}
        />
      )}

      {commandExpandOpen && (
        <CommandExpandPopup
          value={command}
          onSave={setCommand}
          onClose={() => setCommandExpandOpen(false)}
        />
      )}

      <div className="buttons-footer">
        <div className="doc-field">
          <button type="button" className="btn-reset" onClick={handleReset}>
            RESET
          </button>
          <DocDot title="Reset" content={DOCS.reset} position="corner" />
        </div>
        <button type="button" className="btn-send">
          Schedule command
        </button>
      </div>
    </div>
  );
}
