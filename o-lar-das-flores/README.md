# O Lar das Flores · web demo

Landing de una página para la floristería **O Lar das Flores** (Arteixo, A Coruña), hecha con
**Astro**, **GSAP** y **three.js**. Pensada para convertir: el objetivo de cada sección es que la
persona pulse *Pedir por WhatsApp* o *Llamar*.

## Arrancar

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera /dist (estático, se sube a cualquier hosting)
```

## Qué lleva

- **Hero** con una flor 3D procedural (three.js, sin imágenes) que se abre al cargar y sigue al cursor.
  Si el dispositivo no tiene WebGL o el usuario pide "reducir movimiento", se ve una flor SVG estática.
- **CTAs** de WhatsApp y llamada en cabecera, hero, bodas, constructor de mensaje, visita y barra fija en móvil.
- **Constructor de mensaje**: la persona elige qué necesita, fecha y presupuesto, ve el mensaje y se abre
  WhatsApp con el texto ya escrito. No necesita backend.
- **Estado de apertura** ("Abierto ahora, hasta las 20:00") calculado con hora de Madrid.
- **Cómo pedir** con un tallo que crece al hacer scroll (GSAP ScrollTrigger).
- SEO local: título, descripción y JSON-LD `Florist`.

## Dónde se edita cada cosa

| Qué | Dónde |
|---|---|
| Teléfono, WhatsApp, horario, valoración, enlaces | `src/data/site.ts` |
| Textos de servicios | `src/components/Offer.astro` |
| Pasos y opciones del constructor | `src/components/Order.astro` |
| Colores y tipografías | `src/styles/global.css` (variables `:root`) |
| Flor 3D | `src/scripts/flower.ts` |

## Pendiente de confirmar con la clienta

Salió de Google Maps y de las reseñas públicas, no de ella:

- Teléfono `633 70 54 37` y que sea el WhatsApp del negocio.
- Horario (L-V 10:00-13:30 y 17:00-20:00, S 10:00-13:30, D cerrado).
- Dirección exacta (ahora solo "Arteixo, A Coruña") y enlace de Instagram.
- Valoración "4,5 · 22 opiniones" (cambia con el tiempo).
- Promesas del texto: "te enseñamos fotos antes de decidir", entrega a domicilio y pedidos a distancia.
- Las opiniones están resumidas por temas. Sustituidlas por citas reales cuando ella dé permiso.
- No hay fotos reales. Con fotos de sus ramos y bodas la web mejora mucho.
- Crédito del pie ("Propuesta de web por Bretema Studio"): cambiadlo o quitadlo en `src/data/site.ts`.

## Subir a GitHub

```bash
git init -b main && git add -A && git commit -m "Web demo de O Lar das Flores"
gh repo create BretemaStudio/o-lar-das-flores --private --source=. --push
```
