import React, { useRef } from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { FaArrowDown } from 'react-icons/fa6';
import Button from './ui/Button';

const EASE_OUT = [0.23, 1, 0.32, 1];

const Section = styled.section`
  padding: var(--section-y) 0;
  background: var(--brand-white);
`;

const Inner = styled.div`
  max-width: var(--container);
  margin: 0 auto;
  padding: 0 var(--gutter);
`;

/* Banda azul con el corte a 45° del logo en dos esquinas */
const Band = styled(motion.div)`
  position: relative;
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  align-items: center;
  gap: var(--space-7);
  padding: clamp(2.5rem, 1.5rem + 4vw, 5rem);
  overflow: hidden;
  color: var(--brand-white);
  background: linear-gradient(120deg, var(--brand-blue) 0%, var(--blue-700) 100%);
  clip-path: polygon(48px 0, 100% 0, 100% calc(100% - 48px), calc(100% - 48px) 100%, 0 100%, 0 48px);

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    gap: var(--space-6);
    clip-path: polygon(28px 0, 100% 0, 100% calc(100% - 28px), calc(100% - 28px) 100%, 0 100%, 0 28px);
  }
`;

/* Forma de la "i" del logo, grande y translúcida, que se desplaza con el scroll */
const Mark = styled(motion.span)`
  position: absolute;
  right: -40px;
  top: -60px;
  width: 260px;
  height: 260px;
  background: var(--brand-orange);
  opacity: 0.16;
  clip-path: polygon(45% 0, 100% 0, 100% 100%, 0 100%, 0 45%);
  pointer-events: none;

  @media (max-width: 860px) {
    width: 160px;
    height: 160px;
  }
`;

const Copy = styled.div`
  position: relative;
`;

const Title = styled.h2`
  font-size: var(--text-3xl);
  margin-bottom: var(--space-4);
`;

const Text = styled.p`
  max-width: 34rem;
  font-size: var(--text-md);
  color: var(--text-on-inverse-muted);
`;

const Action = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
  justify-self: end;

  @media (max-width: 860px) {
    justify-self: start;
  }
`;

const DownloadButton = styled(Button)`
  min-height: 56px;
  padding: 0 var(--space-7);

  svg {
    transition: transform var(--dur-base) var(--ease-out);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover svg {
      transform: translateY(3px);
    }
  }
`;

const Meta = styled.span`
  font-size: var(--text-sm);
  color: var(--text-on-inverse-muted);
`;

const CallToAction = () => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const markY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [-30, 60]);
  const markRotate = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [-8, 8]);

  return (
    <Section ref={ref}>
      <Inner>
        <Band
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 0.8, ease: EASE_OUT }}
        >
          <Mark style={{ y: markY, rotate: markRotate }} aria-hidden="true" />
          <Copy>
            <Title>{t('callToAction.title')}</Title>
            <Text>{t('callToAction.description')}</Text>
          </Copy>
          <Action>
            <DownloadButton href="/files/catalogo-baco-ingenieria.pdf" download>
              <FaArrowDown aria-hidden="true" />
              {t('callToAction.button')}
            </DownloadButton>
            <Meta>{t('callToAction.meta')}</Meta>
          </Action>
        </Band>
      </Inner>
    </Section>
  );
};

export default CallToAction;
