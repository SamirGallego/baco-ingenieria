import { createGlobalStyle } from 'styled-components';

/*
 * Sistema de diseño de BACO Ingeniería
 * Fuente: Manual de Marca (Entregable). Colores base de marca:
 *   Blanco #F2F2F2 · Azul #0C3C59 · Rojo-naranja #F24C3D
 * Los tonos derivados salen de esos tres y existen por accesibilidad
 * (contraste WCAG AA) o para dar profundidad; no se agregan colores ajenos.
 */
const GlobalStyles = createGlobalStyle`
  :root {
    /* ---------- Color: marca ---------- */
    --brand-white: #F2F2F2;
    --brand-blue: #0C3C59;
    --brand-orange: #F24C3D;

    /* ---------- Color: tonos derivados ---------- */
    --blue-950: #06212F;   /* fondo más profundo (degradados, footer) */
    --blue-700: #14506F;   /* azul aclarado para degradados; 7.8:1 con blanco */
    --blue-100: #DCE6EC;   /* superficie teñida, fondos suaves */
    --orange-700: #C92F21; /* hover de botones */
    --orange-600: #D8382A; /* fondo de botón con texto blanco (4.65:1) */
    --orange-300: #FF7A6B; /* texto naranja sobre azul (4.57:1) */

    /* ---------- Color: roles semánticos ---------- */
    --surface-page: var(--brand-white);
    --surface-card: #FFFFFF;
    --surface-inverse: var(--brand-blue);
    --text-strong: var(--brand-blue);   /* títulos sobre claro (10.4:1) */
    --text-body: #1E3545;               /* párrafos sobre claro (11.4:1) */
    --text-muted: #4A5F6D;              /* texto secundario (6.0:1) */
    --text-on-inverse: var(--brand-white);
    --text-on-inverse-muted: rgba(242, 242, 242, 0.75);
    --line: #D5DEE4;
    --line-inverse: rgba(242, 242, 242, 0.14);
    --accent: var(--brand-orange);       /* líneas, íconos, títulos grandes */
    --accent-on-inverse: var(--orange-300);
    --action: var(--orange-600);         /* botones principales */
    --action-hover: var(--orange-700);
    --focus-ring: var(--orange-600);

    /* Alias heredados (los usan los componentes actuales) */
    --color-primary: var(--brand-blue);
    --color-secondary: var(--blue-700);
    --color-accent: var(--brand-orange);
    --color-light: var(--brand-white);
    --color-dark: var(--text-body);
    --color-text: var(--text-body);

    /* ---------- Tipografía ---------- */
    /* Títulos: Orbitron (manual). Cuerpo: Oxanium, alternativa en Google Fonts
       a Cuyabra (manual): mismas formas cuadradas con esquinas redondeadas. */
    --font-display: 'Orbitron', 'Oxanium', system-ui, sans-serif;
    --font-body: 'Oxanium', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --font-primary: var(--font-body);      /* alias heredado */
    --font-secondary: var(--font-display); /* alias heredado */

    /* Escala fluida (≈ razón 1.25), de 360 px a 1440 px de ancho */
    --text-xs: 0.8125rem;
    --text-sm: 0.875rem;
    --text-base: 1rem;
    --text-md: 1.125rem;
    --text-lg: clamp(1.125rem, 1.05rem + 0.35vw, 1.3125rem);
    --text-xl: clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem);
    --text-2xl: clamp(1.5rem, 1.25rem + 1.1vw, 2rem);
    --text-3xl: clamp(1.75rem, 1.35rem + 1.8vw, 2.625rem);
    --text-4xl: clamp(2rem, 1.3rem + 3.1vw, 3.5rem);

    --leading-tight: 1.15;
    --leading-snug: 1.35;
    --leading-body: 1.65;
    --measure: 68ch; /* ancho máximo de párrafo */

    /* ---------- Espaciado (base 4 px) ---------- */
    --space-1: 0.25rem;
    --space-2: 0.5rem;
    --space-3: 0.75rem;
    --space-4: 1rem;
    --space-5: 1.5rem;
    --space-6: 2rem;
    --space-7: 3rem;
    --space-8: 4rem;
    --space-9: 6rem;
    --section-y: clamp(4rem, 2.5rem + 6vw, 7.5rem);
    --gutter: clamp(1rem, 0.5rem + 3vw, 3rem);
    --container: 1200px;
    --header-h: 80px;

    /* ---------- Forma ---------- */
    /* El logo usa ángulos rectos con esquinas suavizadas y un corte a 45°:
       radios moderados en vez de cápsulas. */
    --radius-sm: 6px;
    --radius-md: 10px;
    --radius-lg: 16px;
    --chamfer: 14px; /* corte a 45° del logo, para clip-path */

    /* Sombras teñidas de azul de marca, no gris neutro */
    --shadow-sm: 0 1px 2px rgba(6, 33, 47, 0.08), 0 2px 6px rgba(6, 33, 47, 0.06);
    --shadow-md: 0 6px 20px rgba(6, 33, 47, 0.10);
    --shadow-lg: 0 18px 44px rgba(6, 33, 47, 0.18);
    --shadow-action: 0 6px 18px rgba(216, 56, 42, 0.28);

    /* ---------- Movimiento ---------- */
    --ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* entradas, salidas y respuestas */
    --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* movimiento en pantalla */
    --ease-fade: cubic-bezier(0.45, 0, 0.55, 1);     /* fundidos cruzados largos */
    --dur-press: 120ms;  /* respuesta al pulsar */
    --dur-fast: 150ms;   /* hover, color */
    --dur-base: 250ms;   /* botones, menús */
    --dur-slow: 450ms;   /* paneles, revelados */
    --transition-fast: var(--dur-fast) var(--ease-out);   /* alias heredado */
    --transition-medium: var(--dur-base) var(--ease-out); /* alias heredado */
    --transition-slow: var(--dur-slow) var(--ease-out);   /* alias heredado */

    color-scheme: light;
  }

  *,
  *::before,
  *::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html {
    scroll-behavior: smooth;
    -webkit-text-size-adjust: 100%;
  }

  body {
    font-family: var(--font-body);
    font-size: var(--text-base);
    line-height: var(--leading-body);
    color: var(--text-body);
    background-color: var(--surface-page);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }

  /* El header es fijo: las anclas no deben quedar tapadas por él */
  section[id] {
    scroll-margin-top: var(--header-h);
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  button {
    cursor: pointer;
    border: none;
    background: none;
    font: inherit;
    color: inherit;
  }

  input,
  textarea,
  select {
    font: inherit;
    color: inherit;
  }

  img,
  svg {
    display: block;
    max-width: 100%;
  }

  img {
    height: auto;
  }

  h1, h2, h3, h4, h5, h6 {
    font-family: var(--font-display);
    font-weight: 700;
    line-height: var(--leading-tight);
    color: inherit;
    text-wrap: balance;
  }

  p {
    text-wrap: pretty;
  }

  ::selection {
    background: var(--brand-orange);
    color: #FFFFFF;
  }

  /* Texto solo para lectores de pantalla */
  .visually-hidden {
    position: absolute !important;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  /* Foco visible solo con teclado */
  :focus-visible {
    outline: 3px solid var(--focus-ring);
    outline-offset: 3px;
    border-radius: 2px;
  }

  /* Respeta a quien pidió menos movimiento en su sistema */
  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }

    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

export default GlobalStyles;
