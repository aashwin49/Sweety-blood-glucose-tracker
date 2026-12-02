export const TIME_SLOTS = [
  { value: 'Morning(fasting)', label: 'Morning (fasting)' },
  { value: 'After breakfast', label: 'After breakfast' },
  { value: 'After lunch', label: 'After lunch' },
  { value: 'After dinner', label: 'After dinner' },
];

export function getTodayLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}