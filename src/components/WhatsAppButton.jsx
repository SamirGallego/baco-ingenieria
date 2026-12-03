import React, { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { FaWhatsapp } from 'react-icons/fa6';

/* Verde oficial de WhatsApp: se mantiene para que se reconozca al instante */
const WA_GREEN = '#25D366';
const WA_GREEN_DARK = '#1EBE5A';

/* Dos ondas suaves al aparecer: llaman la atención una vez y se detienen */
const ping = keyframes`
  0% { transform: scale(1); opacity: 0.55; }
  100% { transform: scale(1.7); opacity: 0; }
`;

const Wrap = styled(motion.div)`
  position: fixed;
  right: max(var(--space-5), env(safe-area-inset-right));
  bottom: max(var(--space-5), env(safe-area-inset-bottom));
  z-index: 999;
  display: flex;
  align-items: center;
  gap: var(--space-3);
`;

const Bubble = styled(motion.span)`
  padding: var(--space-2) var(--space-4);
  font-size: var(--text-sm);
  font-weight: 600;
  white-space: nowrap;
  color: var(--brand-blue);
  background: #FFFFFF;
  box-shadow: var(--shadow-md);
  transform-origin: right center;
  pointer-events: none;
  /* Pico hacia el botón */
  clip-path: polygon(0 0, calc(100% - 8px) 0, calc(100% - 8px) 35%, 100% 50%, calc(100% - 8px) 65%, calc(100% - 8px) 100%, 0 100%);
  padding-right: calc(var(--space-4) + 8px);

  @media (hover: none) {
    display: none;
  }
`;

const Link = styled.a`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  font-size: 32px;
  color: #FFFFFF;
  background: ${WA_GREEN};
  box-shadow:
    0 10px 28px rgba(37, 211, 102, 0.35),
    0 2px 6px rgba(6, 33, 47, 0.18);
  transition:
    background-color var(--dur-fast) ease,
    transform var(--dur-press) var(--ease-out);

  &::before,
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 2px solid ${WA_GREEN};
    opacity: 0;
    pointer-events: none;
    animation: ${ping} 1.6s var(--ease-out) 2;
    animation-delay: 0.6s;
  }

  &::after {
    animation-delay: 1s;
  }

  svg {
    position: relative;
    filter: drop-shadow(0 1px 1px rgba(6, 33, 47, 0.2));
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      background: ${WA_GREEN_DARK};
    }
  }

  &:active {
    transform: scale(0.94);
  }

  &:focus-visible {
    outline: 3px solid var(--brand-blue);
    outline-offset: 3px;
  }

  @media (prefers-reduced-motion: reduce) {
    &::before,
    &::after {
      animation: none;
    }
  }
`;

const WhatsAppButton = ({ phoneNumber = '573122450122' }) => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(false);

  // Aparece al empezar a bajar: en el Hero ya está el botón de contacto
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.35);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const href = `https://wa.me/${phoneNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    t('whatsapp.message')
  )}`;

  return (
    <AnimatePresence>
      {visible && (
        <Wrap
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 12 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
        >
          <AnimatePresence>
            {hover && (
              <Bubble
                aria-hidden="true"
                initial={{ opacity: 0, x: 8, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 8, scale: 0.96 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              >
                {t('whatsapp.bubble')}
              </Bubble>
            )}
          </AnimatePresence>
          <Link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('whatsapp.label')}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            onFocus={() => setHover(true)}
            onBlur={() => setHover(false)}
          >
            <FaWhatsapp aria-hidden="true" />
          </Link>
        </Wrap>
      )}
    </AnimatePresence>
  );
};

export default WhatsAppButton;
