export function getMonthKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatMonthDisplay(monthKey: string): string {
  // '2026-09' -> 'September 2026'
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  const date = new Date(year, month - 1, 1);
  return date.toLocaleString('default', { month: 'long', year: 'numeric' });
}

export function formatDateLabel(dateStr: string): string {
  // Returns 'Today', 'Yesterday', or '28 Sep 2026'
  const target = new Date(dateStr);
  const now = new Date();
  
  const isSameDay = (d1: Date, d2: Date) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);

  if (isSameDay(target, now)) {
    return 'Today';
  }
  if (isSameDay(target, yesterday)) {
    return 'Yesterday';
  }

  return target.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }); // e.g. "28 Sep 2026"
}

export function formatTimeDisplay(timeStr?: string): string {
  if (!timeStr) return '';
  // Check if already in 12h format e.g. "10:42 AM"
  if (timeStr.includes('AM') || timeStr.includes('PM')) {
    return timeStr;
  }
  const [hourStr, minStr] = timeStr.split(':');
  let hour = parseInt(hourStr, 10);
  const min = minStr || '00';
  if (isNaN(hour)) return timeStr;
  const period = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour}:${min} ${period}`;
}
