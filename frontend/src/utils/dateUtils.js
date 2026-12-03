export const TIME_SLOTS = [
  { value: 'Morning(fasting)', label: 'Morning (fasting)' },
  { value: 'After breakfast', label: 'After breakfast' },
  { value: 'After lunch', label: 'After lunch' },
  { value: 'After dinner', label: 'After dinner' },
];

export const SLOT_LABELS = Object.fromEntries(
  TIME_SLOTS.map((slot) => [slot.value, slot.label])
);

export const SLOT_ORDER = Object.fromEntries(
  TIME_SLOTS.map((slot, index) => [slot.value, index])
);

export function formatShortDayMonth(dateStr) {
  if (!dateStr) return '';
  const [, month, day] = dateStr.split('-').map(Number);
  return `${day} ${SHORT_MONTHS[month - 1]}`;
}

export function formatMonthYear(monthStr) {
  if (!monthStr) return '';
  const [year, month] = monthStr.split('-').map(Number);
  return `${SHORT_MONTHS[month - 1]} ${year}`;
}

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function getTodayLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  return `${day} ${SHORT_MONTHS[month - 1]} ${year}`;
}

export function formatDateRange(startDate, endDate) {
  if (!startDate || !endDate) return '';
  if (startDate === endDate) {
    return formatDisplayDate(startDate);
  }

  const [startYear, startMonth, startDay] = startDate.split('-').map(Number);
  const [endYear, endMonth, endDay] = endDate.split('-').map(Number);

  if (startYear === endYear) {
    return `${startDay} ${SHORT_MONTHS[startMonth - 1]} – ${endDay} ${SHORT_MONTHS[endMonth - 1]} ${endYear}`;
  }

  return `${formatDisplayDate(startDate)} – ${formatDisplayDate(endDate)}`;
}