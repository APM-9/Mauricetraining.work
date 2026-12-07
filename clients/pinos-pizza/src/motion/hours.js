// Hero status line: today's hours from the weekly schedule, green dot while open.
// Edit HOURS if the schedule changes (minutes after midnight, Sunday = 0).
const HOURS = {
  0: [12 * 60, 22 * 60],      // Sunday 12–10 PM
  1: [10 * 60, 20 * 60 + 30], // Monday 10 AM–8:30 PM
  2: [10 * 60, 22 * 60],      // Tuesday
  3: [10 * 60, 22 * 60],      // Wednesday
  4: [10 * 60, 22 * 60],      // Thursday
  5: [10 * 60, 23 * 60],      // Friday 10 AM–11 PM
  6: [11 * 60, 23 * 60],      // Saturday 11 AM–11 PM
};

const fmt = (m) => {
  const h = Math.floor(m / 60), min = m % 60;
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}${min ? ':' + String(min).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`;
};

export function initHours() {
  const el = document.querySelector('.status');
  if (!el) return;
  const now = new Date();
  const [open, close] = HOURS[now.getDay()];
  const m = now.getHours() * 60 + now.getMinutes();
  const isOpen = m >= open && m < close;
  el.querySelector('.status__text').textContent = `Today, ${fmt(open)} to ${fmt(close)}`;
  el.classList.toggle('is-closed', !isOpen);
  el.title = isOpen ? 'Open now' : 'Closed now';
}
