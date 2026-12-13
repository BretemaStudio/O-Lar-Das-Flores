/**
 * Todos los datos del negocio en un solo sitio.
 * Lo marcado con  // CONFIRMAR  salió de Google Maps y hay que validarlo con la clienta.
 */
export const site = {
  name: 'O Lar das Flores',
  phoneDisplay: '633 70 54 37', // CONFIRMAR
  phoneTel: '+34633705437',
  whatsapp: '34633705437', // CONFIRMAR que es el número de WhatsApp
  locality: 'Arteixo',
  region: 'A Coruña',
  postalCode: '15142',
  geo: { lat: 43.3049166, lng: -8.510729 },
  placeId: 'ChIJOTkSsxuJLg0REbylB9LnOR4',
  rating: { value: '4,5', count: 22 }, // CONFIRMAR / actualizar (dato de Google Maps)
  // Minutos desde las 00:00. Índice = día de la semana (0 = domingo).
  hours: [
    [],
    [[600, 810], [1020, 1200]],
    [[600, 810], [1020, 1200]],
    [[600, 810], [1020, 1200]],
    [[600, 810], [1020, 1200]],
    [[600, 810], [1020, 1200]],
    [[600, 810]],
  ] as number[][][],
  credit: { name: 'Bretema Studio', url: 'https://github.com/BretemaStudio' },
};

export const waLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const mapsView = `https://www.google.com/maps/search/?api=1&query=${site.geo.lat},${site.geo.lng}&query_place_id=${site.placeId}`;
export const mapsRoute = `https://www.google.com/maps/dir/?api=1&destination=${site.geo.lat},${site.geo.lng}&destination_place_id=${site.placeId}`;

export const fmt = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export const hoursRows = [
  { label: 'Lunes a viernes', days: [1, 2, 3, 4, 5], slots: site.hours[1] },
  { label: 'Sábado', days: [6], slots: site.hours[6] },
  { label: 'Domingo', days: [0], slots: site.hours[0] },
];
