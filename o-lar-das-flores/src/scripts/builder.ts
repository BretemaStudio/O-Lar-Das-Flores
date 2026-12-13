const TYPES: Record<string, string> = {
  ramo: 'encargar un ramo',
  planta: 'pedir una planta',
  distancia: 'enviar flores a alguien que vive lejos',
  boda: 'pedir presupuesto para las flores de una boda o evento',
};

export function initBuilder(whatsapp: string) {
  const root = document.querySelector<HTMLElement>('[data-builder]');
  if (!root) return;

  const radios = root.querySelectorAll<HTMLInputElement>('input[name="tipo"]');
  const date = root.querySelector<HTMLInputElement>('[data-date]')!;
  const budget = root.querySelector<HTMLSelectElement>('select[name="presupuesto"]')!;
  const note = root.querySelector<HTMLTextAreaElement>('textarea[name="nota"]')!;
  const preview = root.querySelector<HTMLElement>('[data-preview]')!;
  const send = root.querySelector<HTMLAnchorElement>('[data-send]')!;

  const now = new Date();
  date.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const compose = () => {
    const type = [...radios].find((r) => r.checked)?.value ?? 'ramo';
    let msg = `Hola, me gustaría ${TYPES[type]}.`;
    if (date.value) {
      const [y, m, d] = date.value.split('-').map(Number);
      const pretty = new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
      msg += ` Lo necesito para el ${pretty}.`;
    }
    if (budget.value !== 'Aún no lo sé') msg += ` Mi presupuesto aproximado es ${budget.value.toLowerCase()}.`;
    if (note.value.trim()) msg += ` ${note.value.trim()}`;
    return `${msg} ¡Gracias!`;
  };

  let timer: number | undefined;
  const update = () => {
    const msg = compose();
    preview.textContent = msg;
    send.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`;
    preview.classList.add('is-updated');
    window.clearTimeout(timer);
    timer = window.setTimeout(() => preview.classList.remove('is-updated'), 350);
  };

  root.addEventListener('input', update);
  root.addEventListener('change', update);

  document.querySelectorAll<HTMLElement>('[data-preset]').forEach((el) => {
    el.addEventListener('click', () => {
      const radio = [...radios].find((r) => r.value === el.dataset.preset);
      if (radio) { radio.checked = true; update(); }
    });
  });

  update();
  preview.classList.remove('is-updated');
}
