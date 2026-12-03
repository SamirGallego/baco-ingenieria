/*
 * Graba un recorrido en video de la página con Playwright.
 *
 *   npm run video            → escritorio (1440×900) y móvil (390×844)
 *   npm run video -- desktop → solo escritorio
 *   npm run video -- mobile  → solo móvil
 *
 * Compila el sitio, lo sirve con `vite preview` y guarda los videos en
 * video/ (WebM de Playwright y, si hay ffmpeg en el PATH, también MP4).
 */
import { chromium } from 'playwright';
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, renameSync, existsSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = join(ROOT, 'video');
const PORT = 4179;
const URL = `http://localhost:${PORT}/`;

const PROFILES = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

const wanted = process.argv.slice(2).filter((a) => PROFILES[a]);
const profiles = wanted.length ? wanted : Object.keys(PROFILES);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- Servidor ---------- */
const run = (cmd, args) => {
  const r = spawnSync([cmd, ...args].join(' '), { cwd: ROOT, stdio: 'inherit', shell: true });
  if (r.status !== 0) throw new Error(`Falló: ${cmd} ${args.join(' ')}`);
};

const startServer = async () => {
  const server = spawn(`npx vite preview --port ${PORT} --strictPort`, {
    cwd: ROOT,
    shell: true,
    stdio: 'ignore',
  });
  for (let i = 0; i < 60; i += 1) {
    try {
      if ((await fetch(URL)).ok) return server;
    } catch {
      /* aún arrancando */
    }
    await sleep(500);
  }
  throw new Error('El servidor de vista previa no respondió');
};

const stopServer = (server) => {
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F']);
  else server.kill('SIGTERM');
};

/* ---------- Movimiento de cámara ---------- */
// Scroll suave con easing, hecho en la página para que el video no salte.
const scrollTo = (page, y, ms = 1600) =>
  page.evaluate(
    ([target, duration]) =>
      new Promise((done) => {
        const start = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const end = Math.max(0, Math.min(typeof target === 'number' ? target : 0, max));
        const t0 = performance.now();
        const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
        const step = (now) => {
          const p = Math.min(1, (now - t0) / duration);
          window.scrollTo(0, start + (end - start) * ease(p));
          if (p < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }),
    [y, ms]
  );

const top = (page, selector, offset = 0) =>
  page.evaluate(
    ([sel, off]) => {
      const el = document.querySelector(sel);
      return el ? el.getBoundingClientRect().top + window.scrollY + off : 0;
    },
    [selector, offset]
  );

const scrollToSection = async (page, selector, { offset = 0, ms = 1600, hold = 2200 } = {}) => {
  await scrollTo(page, await top(page, selector, offset), ms);
  await sleep(hold);
};

/* ---------- Guion del recorrido ---------- */
const tour = async (page, profile) => {
  const mobile = profile === 'mobile';
  const header = mobile ? 64 : 80;

  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });

  // Portada: deja ver la entrada del titular y un cambio de foto
  await sleep(5000);

  if (mobile) {
    // Menú móvil
    await page.getByRole('button', { name: /abrir menú/i }).click();
    await sleep(1800);
    await page.getByRole('button', { name: /cerrar menú/i }).click();
    await sleep(800);
  }

  // Tarjetas "Lo que hacemos"
  await scrollTo(page, mobile ? 520 : 560, 1800);
  await sleep(2500);
  if (mobile) {
    await scrollTo(page, 1100, 1600);
    await sleep(1500);
  }

  // Nosotros: la declaración se ilumina con el scroll, así que va lento
  await scrollToSection(page, '#about', { offset: -header, ms: 1800, hold: 800 });
  const about = await top(page, '#about');
  await scrollTo(page, about + (mobile ? 500 : 350), 3500);
  await sleep(1500);
  await scrollTo(page, about + (mobile ? 1400 : 900), 2500);
  await sleep(2500); // contadores

  // Servicios: recorrido fijo, se pasa servicio por servicio
  const services = await page.evaluate(() => {
    const s = document.getElementById('services');
    return { y: s.offsetTop, travel: s.offsetHeight - window.innerHeight, n: s.querySelectorAll('ol > li').length };
  });
  await scrollTo(page, services.y, 1800);
  await sleep(1500);
  for (let i = 0; i < services.n; i += 1) {
    await scrollTo(page, services.y + services.travel * ((i + 0.5) / services.n), 1400);
    await sleep(1800);
  }

  // Cómo trabajamos
  await scrollToSection(page, '#process', { offset: -header + 10, ms: 1800, hold: 1500 });
  if (mobile) {
    await scrollTo(page, (await top(page, '#process')) + 600, 2200);
    await sleep(1500);
  } else {
    await sleep(1000);
  }

  // Equipo
  await scrollToSection(page, '#team', { offset: -header + 10, ms: 1800, hold: 2200 });
  if (mobile) {
    await scrollTo(page, (await top(page, '#team')) + 700, 2200);
    await sleep(1500);
  }

  // Catálogo
  await scrollToSection(page, 'a[href$="catalogo-baco-ingenieria.pdf"]', {
    offset: -(profile === 'mobile' ? 420 : 380),
    ms: 1600,
    hold: 2000,
  });
  await page.hover('a[href$="catalogo-baco-ingenieria.pdf"]').catch(() => {});
  await sleep(800);

  // Preguntas frecuentes: abre un par de respuestas
  await scrollToSection(page, '#faq', { offset: -header + 10, ms: 1800, hold: 1000 });
  const questions = page.locator('#faq button[aria-expanded]');
  await questions.nth(1).click();
  await sleep(1600);
  await questions.nth(4).click();
  await sleep(1800);

  // Contacto: escribe en el formulario sin enviarlo
  await scrollToSection(page, '#contact', { offset: -header + 10, ms: 1800, hold: 1500 });
  if (mobile) await scrollTo(page, (await top(page, '#contact-name')) - 200, 1600);
  await page.locator('#contact-name').pressSequentially('María Gómez', { delay: 60 });
  await page.locator('#contact-email').pressSequentially('maria@ejemplo.com', { delay: 45 });
  await page.locator('#contact-subject').pressSequentially('Sistema de bombeo para edificio', { delay: 40 });
  await sleep(1500);

  // Pie de página y regreso arriba
  await scrollTo(page, 1e7, 2200);
  await sleep(2500);
  await scrollTo(page, 0, 2600);
  await sleep(2000);

  // Cambio de idioma
  await page.getByRole('button', { name: /cambiar a inglés/i }).first().click();
  await sleep(3000);
};

/* ---------- Grabación ---------- */
// Duración del tramo en blanco inicial (mientras la página carga)
const blankLead = (webm) => {
  const r = spawnSync(
    'ffmpeg',
    ['-hide_banner', '-i', webm, '-t', '20', '-vf', 'negate,blackdetect=d=0.05:pix_th=0.05:pic_th=0.98', '-an', '-f', 'null', '-'],
    { encoding: 'utf8' }
  );
  const m = /black_start:0(?:\.0+)? black_end:([\d.]+)/.exec(r.stderr || '');
  return m ? Number(m[1]) + 0.1 : 0;
};

// Recorta el inicio en blanco y convierte a MP4 a 30 fps constantes
const toMp4 = (webm, mp4) => {
  const trimSeconds = blankLead(webm);
  const r = spawnSync(
    'ffmpeg',
    ['-y', '-loglevel', 'error', '-i', webm, '-ss', trimSeconds.toFixed(2), '-vf', 'fps=30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'slow', '-movflags', '+faststart', mp4],
    { stdio: 'inherit' }
  );
  return r.status === 0;
};

const main = async () => {
  console.log('Compilando el sitio…');
  run('npx', ['vite', 'build']);

  mkdirSync(OUT, { recursive: true });
  const server = await startServer();
  const browser = await chromium.launch();

  try {
    for (const profile of profiles) {
      console.log(`Grabando ${profile}…`);
      const tmp = join(OUT, `.tmp-${profile}`);
      rmSync(tmp, { recursive: true, force: true });
      const { viewport } = PROFILES[profile];
      const context = await browser.newContext({
        ...PROFILES[profile],
        locale: 'es-CO',
        recordVideo: { dir: tmp, size: viewport },
      });
      const page = await context.newPage();
      await tour(page, profile);
      const video = page.video();
      await context.close();

      const webm = join(OUT, `baco-${profile}.webm`);
      renameSync(await video.path(), webm);
      rmSync(tmp, { recursive: true, force: true });

      const mp4 = join(OUT, `baco-${profile}.mp4`);
      if (toMp4(webm, mp4) && existsSync(mp4)) console.log(`  → ${mp4}`);
      else console.log(`  → ${webm} (sin ffmpeg no se generó MP4)`);
    }
  } finally {
    await browser.close();
    stopServer(server);
  }
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
