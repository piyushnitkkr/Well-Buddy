// ── Date Helpers ────────────────────────────────────────────────────────────
/**
 * Format a Date to HH:MM string (e.g. "08:30")
 */
export const toTimeString = (date: Date): string => {
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
};

/**
 * Format a Date to a readable string like "Mon, 4 May"
 */
export const toShortDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
};

/**
 * Format a Date to "4 May 2025, 8:30 AM"
 */
export const toFullDateTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
};

/**
 * Returns "Today", "Yesterday", or short date
 */
export const toRelativeDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return toShortDate(d);
};

/**
 * Get time from now in a human-readable string: "in 5 min", "at 08:30 PM"
 */
export const timeFromNow = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  const absDiff = Math.abs(diff);
  const isFuture = diff > 0;

  const minutes = Math.round(absDiff / 60000);
  const hours = Math.round(absDiff / 3600000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return isFuture ? `in ${minutes} min` : `${minutes} min ago`;
  
  // For future reminders today, show the exact time
  if (isFuture && hours < 24) {
    return `at ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }

  if (hours < 24) return isFuture ? `in ${hours} hr` : `${hours} hr ago`;
  return toRelativeDate(d);
};

/**
 * Return the greeting based on hour
 */
export const getGreeting = (): { text: string; emoji: string } => {
  const hour = new Date().getHours();
  if (hour < 12) return { text: 'Good Morning', emoji: '☀️' };
  if (hour < 17) return { text: 'Good Afternoon', emoji: '🌤️' };
  return { text: 'Good Evening', emoji: '🌙' };
};

/**
 * Calculate the next reminder time based on scheduled times and frequency
 */
export const calculateNextReminder = (times: string[], frequency: string): Date => {
  const now = new Date();
  
  // Create candidates for today
  const candidates = times.map(time => {
    const [hours, minutes] = time.split(':').map(Number);
    const d = new Date(now);
    d.setHours(hours, minutes, 0, 0);
    return d;
  }).sort((a, b) => a.getTime() - b.getTime());

  // Find the first future one today
  for (const candidate of candidates) {
    if (candidate.getTime() > now.getTime()) return candidate;
  }

  // No more today → jump to tomorrow (or +7 days for weekly)
  const nextOccurrence = new Date(candidates[0]);
  if (frequency === 'weekly') {
    nextOccurrence.setDate(nextOccurrence.getDate() + 7);
  } else {
    nextOccurrence.setDate(nextOccurrence.getDate() + 1);
  }
  return nextOccurrence;
};
