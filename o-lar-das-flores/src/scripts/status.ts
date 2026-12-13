import { site, fmt } from '../data/site';

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const SHORT: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function madridNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '0';
  const hour = Number(get('hour')) % 24;
  return { day: SHORT[get('weekday')] ?? 0, minutes: hour * 60 + Number(get('minute')) };
}

function describe() {
  const { day, minutes } = madridNow();
  const today = site.hours[day];
  const current = today.find(([a, b]) => minutes >= a && minutes < b);
  if (current) return { open: true, text: `Abierto ahora, hasta las ${fmt(current[1])}` };

  const next = today.find(([a]) => a > minutes);
  if (next) return { open: false, text: `Cerrado ahora, abrimos hoy a las ${fmt(next[0])}` };

  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const slot = site.hours[d][0];
    if (slot) {
      const when = i === 1 ? 'mañana' : `el ${DAYS[d]}`;
      return { open: false, text: `Cerrado ahora, abrimos ${when} a las ${fmt(slot[0])}` };
    }
  }
  return { open: false, text: 'Cerrado ahora' };
}

export function initStatus() {
  const render = () => {
    const { open, text } = describe();
    document.querySelectorAll<HTMLElement>('[data-open-status]').forEach((el) => {
      el.dataset.open = open ? 'yes' : 'no';
      const t = el.querySelector('[data-open-text]');
      if (t) t.textContent = text;
    });
    const { day } = madridNow();
    document.querySelectorAll<HTMLElement>('[data-hours] [data-days]').forEach((row) => {
      row.classList.toggle('is-today', (row.dataset.days ?? '').split(',').includes(String(day)));
    });
  };
  render();
  setInterval(render, 60_000);
}
