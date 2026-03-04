# Documentation: Create Command

Behavior of Create Command form fields.

---

## Command

Text field for entering a command. Placeholder «Enter a command». Size: 420px × 115px.

Expand button (Expand to full icon) on the right. Click opens a modal with a larger input field. The modal shows the current value; user can edit. CANCEL and OK buttons. OK saves changes and closes. CANCEL, click on overlay, or Escape close without saving.

On RESET the field is cleared.

---

## Schedule

### Schedule type (Send now / Scheduled time)

Dropdown selector. Two options: **Send now** (immediate send, default) and **Scheduled time** (send on schedule).

Opens on click or Enter when focused. Closes on click outside or when an option is selected.

With **Send now** only this field is shown. With **Scheduled time** timezone, date, and time are also shown.

When switching to Send now, calendar and timezone popup close. Date, time, and timezone values are kept but not displayed.

### Timezone

Timezone selector field. Visible only when Scheduled time is selected.

### Date (calendar)

Date field in DD.MM.YYYY format. Click opens the calendar.

On first show and after RESET the field is prefilled with today's date. Placeholder `DD.MM.YYYY` shows only when the field is empty.

Visible only when Scheduled time is selected. Size: 150px × 56px.

Calendar opens on click anywhere on the field. Closes on click outside, CANCEL, or OK (OK applies the date). Month navigation, 5-week grid. Click a day to select, OK applies. Manual date entry is supported.

### Time

Time field with manual input only. Supports 12-hour (with AM/PM) and 24-hour format.

On first show and after RESET the field is prefilled with current time. Placeholder `HH:MM` shows only when the field is empty.

Visible only when Scheduled time is selected. Size: 132px × 56px.

With 12-hour format the AM/PM chip is shown for period toggle. With 24-hour format the chip is hidden.

---

## Field order when Scheduled time is selected

Schedule type → Timezone → Date and Time (same row, 20px gap).

---

## RESET

On RESET: Command is cleared, schedule type → Send now, date → today, time → current time, all popups close.
