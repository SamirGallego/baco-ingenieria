import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight, FaXmark } from 'react-icons/fa6';

const EASE_OUT = [0.23, 1, 0.32, 1];
const SWIPE_PX = 60;

/*
 * Carrusel de proyectos en una ventana modal.
 * Teclado: ← → para navegar, Escape para cerrar, Tab queda dentro del modal.
 * Táctil: deslizar a los lados cambia de foto.
 */

const Backdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-5);
  background: rgba(6, 33, 47, 0.9);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);

  @media (max-width: 640px) {
    padding: var(--space-3);
  }
`;

const Dialog = styled(motion.div)`
  position: relative;
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: var(--space-4);
  width: min(1100px, 100%);
  max-height: 100%;
  color: var(--brand-white);
`;

const Top = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);

  h2 {
    font-size: var(--text-xl);
  }

  span {
    display: block;
    margin-top: var(--space-1);
    font-size: var(--text-sm);
    color: var(--text-on-inverse-muted);
  }
`;

const IconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  font-size: 1.1rem;
  color: var(--brand-white);
  background: ${({ $primary }) => ($primary ? 'var(--action)' : 'rgba(242, 242, 242, 0.12)')};
  clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px);
  transition:
    background-color var(--dur-fast) ease,
    transform var(--dur-press) var(--ease-out);

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      background: ${({ $primary }) => ($primary ? 'var(--action-hover)' : 'rgba(242, 242, 242, 0.24)')};
    }
  }

  &:active {
    transform: scale(0.94);
  }

  &:focus-visible {
    outline: 2px solid var(--brand-white);
    outline-offset: -6px;
  }

  &:disabled {
    opacity: 0.35;
    cursor: default;
  }
`;

/* Escenario de la foto: mismo corte a 45° que el resto del sitio */
const Stage = styled.div`
  position: relative;
  min-height: 0;
  aspect-ratio: 16 / 10;
  max-height: calc(100svh - 260px);
  width: 100%;
  overflow: hidden;
  background: var(--blue-950);
  clip-path: polygon(40px 0, 100% 0, 100% calc(100% - 40px), calc(100% - 40px) 100%, 0 100%, 0 40px);
  touch-action: pan-y;

  @media (max-width: 640px) {
    aspect-ratio: 4 / 3;
    clip-path: polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px);
  }
`;

const Slide = styled(motion.img)`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
`;

const NavLayer = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-4);
  pointer-events: none;

  > * {
    pointer-events: auto;
  }

  @media (max-width: 640px) {
    display: none;
  }
`;

const Bottom = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
`;

const Caption = styled(motion.p)`
  font-size: var(--text-md);
  font-weight: 500;
`;

const Count = styled.span`
  flex-shrink: 0;
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--text-on-inverse-muted);
`;

const MobileNav = styled.div`
  display: none;
  gap: var(--space-2);

  @media (max-width: 640px) {
    display: flex;
  }
`;

const Thumbs = styled.div`
  display: flex;
  gap: var(--space-2);
  overflow-x: auto;
  padding-bottom: var(--space-1);
  scrollbar-width: thin;
`;

const Thumb = styled.button`
  position: relative;
  flex: 0 0 auto;
  width: 88px;
  height: 60px;
  padding: 0;
  overflow: hidden;
  opacity: ${({ $active }) => ($active ? 1 : 0.45)};
  transition: opacity var(--dur-base) ease;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 3px;
    background: var(--brand-orange);
    transform: scaleX(${({ $active }) => ($active ? 1 : 0)});
    transform-origin: left center;
    transition: transform var(--dur-slow) var(--ease-out);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      opacity: 1;
    }
  }

  @media (max-width: 640px) {
    width: 64px;
    height: 44px;
  }
`;

const slideVariants = {
  enter: ({ dir, reduce }) => (reduce ? { opacity: 0 } : { opacity: 0, x: dir * 48 }),
  center: { opacity: 1, x: 0 },
  exit: ({ dir, reduce }) => (reduce ? { opacity: 0 } : { opacity: 0, x: dir * -48 }),
};

const ProjectsModal = ({ open, onClose, title, photos, startIndex = 0 }) => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [[index, dir], setState] = useState([0, 1]);
  const dialogRef = useRef(null);
  const returnFocusRef = useRef(null);
  const total = photos.length;

  const go = useCallback(
    (delta) => setState(([i]) => [(i + delta + total) % total, delta]),
    [total]
  );
  const goTo = (i) => setState(([current]) => [i, i > current ? 1 : -1]);

  // Al abrir: va a la foto pedida (o la primera), guarda el foco y bloquea el scroll de fondo
  useEffect(() => {
    if (!open) return undefined;
    setState([Math.min(startIndex, Math.max(photos.length - 1, 0)), 1]);
    returnFocusRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      returnFocusRef.current?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al abrir
  }, [open]);

  // Teclado: flechas, Escape y foco atrapado dentro del modal
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll('button:not(:disabled)');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, go]);

  const photo = photos[index] || photos[0];

  return createPortal(
    <AnimatePresence>
      {open && photo && (
        <Backdrop
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE_OUT }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <Dialog
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="projects-modal-title"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
          >
            <Top>
              <div>
                <h2 id="projects-modal-title">{title}</h2>
                <span>{t('projects.subtitle', { count: total })}</span>
              </div>
              <IconButton type="button" onClick={onClose} aria-label={t('projects.close')} autoFocus>
                <FaXmark aria-hidden="true" />
              </IconButton>
            </Top>

            <Stage>
              <AnimatePresence initial={false} custom={{ dir, reduce: reduceMotion }}>
                <Slide
                  key={index}
                  src={photo.src}
                  alt={photo.caption || title}
                  custom={{ dir, reduce: reduceMotion }}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                  drag={total > 1 ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.6}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -SWIPE_PX) go(1);
                    else if (info.offset.x > SWIPE_PX) go(-1);
                  }}
                  draggable={false}
                />
              </AnimatePresence>

              {total > 1 && (
                <NavLayer>
                  <IconButton type="button" onClick={() => go(-1)} aria-label={t('projects.prev')}>
                    <FaArrowLeft aria-hidden="true" />
                  </IconButton>
                  <IconButton type="button" $primary onClick={() => go(1)} aria-label={t('projects.next')}>
                    <FaArrowRight aria-hidden="true" />
                  </IconButton>
                </NavLayer>
              )}
            </Stage>

            <div>
              <Bottom>
                <AnimatePresence mode="wait" initial={false}>
                  <Caption
                    key={index}
                    aria-live="polite"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                  >
                    {photo.caption || title}
                  </Caption>
                </AnimatePresence>
                <MobileNav>
                  <IconButton type="button" onClick={() => go(-1)} aria-label={t('projects.prev')} disabled={total < 2}>
                    <FaArrowLeft aria-hidden="true" />
                  </IconButton>
                  <IconButton type="button" $primary onClick={() => go(1)} aria-label={t('projects.next')} disabled={total < 2}>
                    <FaArrowRight aria-hidden="true" />
                  </IconButton>
                </MobileNav>
                <Count aria-hidden="true">
                  {index + 1} / {total}
                </Count>
              </Bottom>

              {total > 1 && (
                <Thumbs style={{ marginTop: 'var(--space-4)' }}>
                  {photos.map((p, i) => (
                    <Thumb
                      key={p.src}
                      type="button"
                      $active={i === index}
                      aria-label={t('projects.goTo', { n: i + 1 })}
                      aria-current={i === index ? 'true' : undefined}
                      onClick={() => goTo(i)}
                    >
                      <img src={p.src} alt="" loading="lazy" decoding="async" />
                    </Thumb>
                  ))}
                </Thumbs>
              )}
            </div>
          </Dialog>
        </Backdrop>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default ProjectsModal;
