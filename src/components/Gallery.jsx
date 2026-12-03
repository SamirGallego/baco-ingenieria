import React, { useEffect, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'framer-motion';
import {
  FaFaucetDrip,
  FaWater,
  FaPersonSwimming,
  FaHotTubPerson,
  FaSeedling,
  FaExpand,
  FaPause,
  FaPlay,
  FaArrowLeft,
  FaArrowRight,
  FaImages,
} from 'react-icons/fa6';
import { galleryThemes } from '../data/gallery';
import ProjectsModal from './ui/ProjectsModal';
import { Placeholder } from './ui/ImageSlot';
import { Eyebrow } from './Process';

const EASE_OUT = [0.23, 1, 0.32, 1];
const AUTOPLAY_MS = 6000;
const MAX_PANELS = 8; // en la franja; el visor a pantalla completa muestra todas
const SWIPE_PX = 50;

const ICONS = {
  pumpingSystems: FaFaucetDrip,
  treatmentPlants: FaWater,
  poolEquipment: FaPersonSwimming,
  waterHeaters: FaHotTubPerson,
  irrigationSystems: FaSeedling,
};

const pad = (n) => String(n).padStart(2, '0');

/*
 * Galería por línea de servicio.
 * Carrusel de "paneles que se abren": la foto activa se despliega a lo ancho
 * y las demás quedan como láminas con su número, todas con el corte a 45°
 * de la marca. Avanza solo (barra naranja = tiempo restante), se pausa al
 * pasar el ratón, al enfocar o con el botón de pausa. Al cambiar de línea,
 * la franja sube como el nivel del agua (igual que en Servicios).
 * Teclado: ← → entre fotos, Enter amplía. Táctil: deslizar a los lados.
 */

const Section = styled.section`
  padding: var(--section-y) 0;
  background: var(--surface-page);
  overflow: hidden;
`;

const Inner = styled.div`
  max-width: var(--container);
  margin: 0 auto;
  padding: 0 var(--gutter);
`;

const Head = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-6);
  align-items: end;
  margin-bottom: var(--space-7);

  h2 {
    font-size: var(--text-3xl);
    color: var(--brand-blue);
  }

  > p {
    max-width: 34rem;
    font-size: var(--text-md);
    color: var(--text-muted);
  }

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    gap: var(--space-4);
    margin-bottom: var(--space-6);
  }
`;

/* ---------- Pestañas de líneas de servicio ---------- */
const Tabs = styled.div`
  display: flex;
  gap: var(--space-2);
  margin-bottom: var(--space-5);
  overflow-x: auto;
  scrollbar-width: none;
  /* deja ver que hay más pestañas al deslizar en móvil */
  margin-inline: calc(-1 * var(--gutter));
  padding-inline: var(--gutter);

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Tab = styled.button`
  position: relative;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 48px;
  padding: 0 var(--space-4);
  font-weight: 600;
  color: ${({ $active }) => ($active ? 'var(--brand-blue)' : 'var(--text-muted)')};
  background: ${({ $active }) => ($active ? 'var(--surface-card)' : 'transparent')};
  box-shadow: ${({ $active }) => ($active ? 'var(--shadow-sm)' : 'none')};
  clip-path: polygon(10px 0, 100% 0, 100% 100%, 0 100%, 0 10px);
  transition:
    color var(--dur-fast) ease,
    background-color var(--dur-base) ease,
    transform var(--dur-press) var(--ease-out);

  svg {
    color: ${({ $active }) => ($active ? 'var(--brand-orange)' : 'currentColor')};
    transition: color var(--dur-fast) ease;
  }

  .count {
    font-family: var(--font-display);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
    color: var(--text-muted);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: var(--brand-blue);
    }
  }

  &:active {
    transform: scale(0.97);
  }

  &:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: -4px;
  }
`;

const TabLine = styled(motion.span)`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: var(--brand-orange);
`;

/* ---------- Franja de paneles ---------- */
const Strip = styled(motion.div)`
  display: flex;
  height: clamp(340px, 22rem + 14vw, 580px);
  touch-action: pan-y;
  user-select: none;

  @media (max-width: 760px) {
    height: clamp(320px, 100vw, 460px);
  }
`;

const progress = keyframes`
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
`;

const Panel = styled.button`
  --cut: 14px;
  position: relative;
  flex: 1 1 0%;
  min-width: 0;
  padding: 0;
  overflow: hidden;
  text-align: left;
  color: var(--brand-white);
  background: var(--blue-950);
  clip-path: polygon(var(--cut) 0, 100% 0, 100% calc(100% - var(--cut)), calc(100% - var(--cut)) 100%, 0 100%, 0 var(--cut));
  transition:
    flex-grow 750ms var(--ease-in-out),
    margin 750ms var(--ease-in-out),
    clip-path 750ms var(--ease-in-out);

  & + & {
    margin-left: var(--space-2);
  }

  &[data-active='true'] {
    --cut: 36px;
    flex-grow: 7;
    cursor: zoom-in;
  }

  &[data-placeholder='true'][data-active='true'] {
    cursor: default;
  }

  /* Móvil: solo la foto activa y una lámina a cada lado */
  @media (max-width: 760px) {
    & + & {
      margin-left: 6px;
    }

    &[data-active='true'] {
      --cut: 24px;
      flex-grow: 10;
    }

    &[data-far='true'] {
      flex-grow: 0;
      margin-left: 0;
    }
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible .shade {
    box-shadow: inset 0 0 0 3px var(--brand-orange);
  }

  img,
  .ph {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
    transform: scale(1.12);
    transition: transform 1200ms var(--ease-out);
    -webkit-user-drag: none;
  }

  &[data-active='true'] img,
  &[data-active='true'] .ph {
    transform: scale(1);
  }

  /* Láminas: azul de marca encima; la activa solo oscurece la base para el texto */
  .shade {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(180deg, rgba(6, 33, 47, 0) 45%, rgba(6, 33, 47, 0.85) 100%),
      rgba(12, 60, 89, 0.62);
    transition: background-color var(--dur-slow) var(--ease-out);
  }

  &[data-active='true'] .shade {
    background:
      linear-gradient(180deg, rgba(6, 33, 47, 0) 50%, rgba(6, 33, 47, 0.88) 100%),
      rgba(12, 60, 89, 0);
  }

  @media (hover: hover) and (pointer: fine) {
    &[data-active='false']:hover .shade {
      background-color: rgba(12, 60, 89, 0.3);
    }
  }

  /* Número vertical de cada lámina */
  .num {
    position: absolute;
    left: 50%;
    bottom: var(--space-5);
    font-family: var(--font-display);
    font-size: var(--text-sm);
    font-weight: 700;
    letter-spacing: 0.1em;
    writing-mode: vertical-rl;
    transform: translateX(-50%) rotate(180deg);
    transition: opacity var(--dur-base) ease;
  }

  &[data-active='true'] .num {
    opacity: 0;
  }

  /* Pie de la foto activa: entra cuando el panel ya se abrió */
  .info {
    position: absolute;
    left: clamp(1.25rem, 0.75rem + 2vw, 2.25rem);
    right: clamp(1.25rem, 0.75rem + 2vw, 2.25rem);
    bottom: clamp(1.25rem, 0.75rem + 2vw, 2rem);
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-4);
    opacity: 0;
    transform: translateY(10px);
    transition:
      opacity 200ms ease,
      transform 200ms ease;
    pointer-events: none;
  }

  &[data-active='true'] .info {
    opacity: 1;
    transform: none;
    transition:
      opacity 500ms var(--ease-out) 350ms,
      transform 500ms var(--ease-out) 350ms;
  }

  .info small {
    display: block;
    margin-bottom: var(--space-1);
    font-size: var(--text-xs);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--accent-on-inverse);
  }

  .info strong {
    display: block;
    font-family: var(--font-display);
    font-size: var(--text-xl);
    font-weight: 600;
    line-height: var(--leading-snug);
    /* el pie nunca se sale del panel */
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    overflow-wrap: anywhere;
  }

  .zoom {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    background: var(--action);
    clip-path: polygon(11px 0, 100% 0, 100% calc(100% - 11px), calc(100% - 11px) 100%, 0 100%, 0 11px);
  }

  @media (max-width: 760px) {
    .info strong {
      font-size: var(--text-md);
    }

    .zoom {
      width: 38px;
      height: 38px;
    }
  }

  /* Tiempo hasta la siguiente foto */
  .bar {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 4px;
    background: var(--brand-orange);
    transform-origin: left center;
    transform: scaleX(0);
    animation: ${progress} ${AUTOPLAY_MS}ms linear forwards;
  }
`;

/* ---------- Controles bajo la franja ---------- */
const Controls = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-top: var(--space-5);
`;

const Counter = styled.p`
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
  font-family: var(--font-display);
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);

  b {
    font-size: var(--text-2xl);
    font-weight: 700;
    color: var(--brand-blue);
  }
`;

const ControlGroup = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-2);
`;

const Ctrl = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-width: 48px;
  height: 48px;
  padding: 0 ${({ $wide }) => ($wide ? 'var(--space-4)' : '0')};
  font-weight: 600;
  color: ${({ $primary }) => ($primary ? '#fff' : 'var(--brand-blue)')};
  background: ${({ $primary }) => ($primary ? 'var(--action)' : 'var(--surface-card)')};
  box-shadow: var(--shadow-sm);
  clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px);
  transition:
    background-color var(--dur-fast) ease,
    transform var(--dur-press) var(--ease-out);

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      background: ${({ $primary }) => ($primary ? 'var(--action-hover)' : 'var(--blue-100)')};
    }
  }

  &:active {
    transform: scale(0.94);
  }

  &:focus-visible {
    outline: 2px solid ${({ $primary }) => ($primary ? '#fff' : 'var(--focus-ring)')};
    outline-offset: -6px;
  }

  @media (max-width: 560px) {
    .label {
      display: none;
    }

    padding: 0;
  }
`;

const Gallery = () => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { amount: 0.35 });

  const [themeIndex, setThemeIndex] = useState(0);
  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const panelRefs = useRef([]);
  const tabRefs = useRef([]);
  const focusPanel = useRef(false);
  const pointer = useRef(null);
  const swiped = useRef(false);

  const theme = galleryThemes[themeIndex];
  const photos = theme ? theme.photos.slice(0, MAX_PANELS) : [];
  const total = photos.length;

  // Devuelve el foco al panel nuevo cuando se navega con el teclado
  useEffect(() => {
    if (focusPanel.current) {
      focusPanel.current = false;
      panelRefs.current[active]?.focus();
    }
  }, [active]);

  if (!theme) return null;

  const themeTitle = t(`services.${theme.key}.title`);
  const autoplay = !reduceMotion && total > 1;
  const running = autoplay && inView && !userPaused && !hovering && !focused && !modalOpen;

  const go = (delta) => setActive((i) => (i + delta + total) % total);

  const selectTheme = (index) => {
    if (index === themeIndex) return;
    setThemeIndex(index);
    setActive(0);
  };

  const onTabKey = (e, index) => {
    const n = galleryThemes.length;
    let next = null;
    if (e.key === 'ArrowRight') next = (index + 1) % n;
    else if (e.key === 'ArrowLeft') next = (index - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next === null) return;
    e.preventDefault();
    selectTheme(next);
    tabRefs.current[next]?.focus();
  };

  const onPanelKey = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    focusPanel.current = true;
    go(e.key === 'ArrowRight' ? 1 : -1);
  };

  const onPanelClick = (index) => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    if (index !== active) {
      setActive(index);
    } else if (!theme.placeholder) {
      setModalOpen(true);
    }
  };

  // Deslizar a los lados (táctil o arrastre con ratón)
  const onPointerDown = (e) => {
    pointer.current = { x: e.clientX, y: e.clientY };
    swiped.current = false;
  };
  const onPointerUp = (e) => {
    if (!pointer.current) return;
    const dx = e.clientX - pointer.current.x;
    const dy = e.clientY - pointer.current.y;
    pointer.current = null;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true;
      go(dx < 0 ? 1 : -1);
    }
  };

  // La franja sube como el nivel del agua al cambiar de línea
  const reveal = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { clipPath: 'inset(100% 0% 0% 0%)' },
        animate: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.8, ease: EASE_OUT } },
        exit: { opacity: 0, transition: { duration: 0.2 } },
      };

  return (
    <Section id="gallery" ref={sectionRef} aria-labelledby="gallery-title">
      <Inner>
        <Head>
          <div>
            <Eyebrow>{t('gallery.label')}</Eyebrow>
            <h2 id="gallery-title">{t('gallery.title')}</h2>
          </div>
          <p>{t('gallery.lead')}</p>
        </Head>

        <Tabs role="tablist" aria-label={t('gallery.tabsLabel')}>
          {galleryThemes.map(({ key, photos: all, placeholder }, index) => {
            const selected = index === themeIndex;
            return (
              <Tab
                key={key}
                ref={(el) => { tabRefs.current[index] = el; }}
                type="button"
                role="tab"
                id={`gallery-tab-${key}`}
                aria-selected={selected}
                aria-controls="gallery-panel"
                tabIndex={selected ? 0 : -1}
                $active={selected}
                onClick={() => selectTheme(index)}
                onKeyDown={(e) => onTabKey(e, index)}
              >
                {React.createElement(ICONS[key], { 'aria-hidden': true })}
                {t(`services.${key}.title`)}
                {!placeholder && <span className="count" aria-hidden="true">{pad(all.length)}</span>}
                {selected && (
                  <TabLine
                    layoutId="gallery-tab-line"
                    transition={{ duration: reduceMotion ? 0 : 0.45, ease: EASE_OUT }}
                  />
                )}
              </Tab>
            );
          })}
        </Tabs>

        <div
          id="gallery-panel"
          role="tabpanel"
          aria-labelledby={`gallery-tab-${theme.key}`}
          aria-roledescription="carrusel"
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHovering(true)}
          onPointerLeave={() => setHovering(false)}
          onFocus={() => setFocused(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
        >
          <AnimatePresence mode="wait" initial={false}>
            <Strip
              key={theme.key}
              {...reveal}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => { pointer.current = null; }}
            >
              {photos.map((photo, index) => {
                const isActive = index === active;
                const caption = photo.caption || themeTitle;
                return (
                  <Panel
                    key={photo.src || photo.caption}
                    ref={(el) => { panelRefs.current[index] = el; }}
                    type="button"
                    data-active={isActive}
                    data-far={Math.abs(index - active) > 1}
                    data-placeholder={theme.placeholder}
                    tabIndex={isActive ? 0 : -1}
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={
                      isActive
                        ? theme.placeholder
                          ? `${t('gallery.pending')}: ${caption}`
                          : t('gallery.expand', { caption })
                        : t('gallery.select', { n: index + 1, caption })
                    }
                    onClick={() => onPanelClick(index)}
                    onKeyDown={onPanelKey}
                  >
                    {photo.src ? (
                      <img src={photo.src} alt="" loading="lazy" decoding="async" draggable={false} />
                    ) : (
                      <Placeholder className="ph">
                        {React.createElement(ICONS[theme.key], { 'aria-hidden': true })}
                      </Placeholder>
                    )}
                    <span className="shade" aria-hidden="true" />
                    <span className="num" aria-hidden="true">{pad(index + 1)}</span>
                    <span className="info" aria-hidden="true">
                      <span>
                        <small>{theme.placeholder ? t('gallery.pending') : themeTitle}</small>
                        <strong>{caption}</strong>
                      </span>
                      {!theme.placeholder && (
                        <span className="zoom">
                          <FaExpand />
                        </span>
                      )}
                    </span>
                    {isActive && autoplay && (
                      <span
                        className="bar"
                        aria-hidden="true"
                        style={{ animationPlayState: running ? 'running' : 'paused' }}
                        onAnimationEnd={() => go(1)}
                      />
                    )}
                  </Panel>
                );
              })}
            </Strip>
          </AnimatePresence>

          <Controls>
            <Counter aria-hidden="true">
              <b>{pad(active + 1)}</b>/ {pad(total)}
            </Counter>
            <ControlGroup>
              {!theme.placeholder && (
                <Ctrl type="button" $wide onClick={() => setModalOpen(true)} aria-haspopup="dialog">
                  <FaImages aria-hidden="true" />
                  <span className="label">{t('gallery.viewAll', { count: theme.photos.length })}</span>
                </Ctrl>
              )}
              {autoplay && (
                <Ctrl
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  aria-label={userPaused ? t('gallery.play') : t('gallery.pause')}
                  aria-pressed={userPaused}
                >
                  {userPaused ? <FaPlay aria-hidden="true" /> : <FaPause aria-hidden="true" />}
                </Ctrl>
              )}
              <Ctrl type="button" onClick={() => go(-1)} aria-label={t('gallery.prev')} disabled={total < 2}>
                <FaArrowLeft aria-hidden="true" />
              </Ctrl>
              <Ctrl type="button" $primary onClick={() => go(1)} aria-label={t('gallery.next')} disabled={total < 2}>
                <FaArrowRight aria-hidden="true" />
              </Ctrl>
            </ControlGroup>
          </Controls>
        </div>
      </Inner>

      {!theme.placeholder && (
        <ProjectsModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={themeTitle}
          photos={theme.photos}
          startIndex={active}
        />
      )}
    </Section>
  );
};

export default Gallery;
