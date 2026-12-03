import React, { useRef } from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { FaComments, FaDraftingCompass, FaTools, FaCheckCircle } from 'react-icons/fa';

const EASE_OUT = [0.23, 1, 0.32, 1];

/* Etapas tomadas del catálogo: asesoría, diseño, instalación y puesta a punto */
const STEPS = [
  { key: 'advice', icon: FaComments },
  { key: 'design', icon: FaDraftingCompass },
  { key: 'build', icon: FaTools },
  { key: 'startup', icon: FaCheckCircle },
];

const Section = styled.section`
  padding: var(--section-y) 0;
  background: var(--surface-card);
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
  margin-bottom: var(--space-8);

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    gap: var(--space-4);
    margin-bottom: var(--space-7);
  }
`;

export const Eyebrow = styled.p`
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ $inverse }) => ($inverse ? 'var(--accent-on-inverse)' : 'var(--orange-600)')};
  margin-bottom: var(--space-3);

  &::before {
    content: '';
    width: 28px;
    height: 2px;
    background: currentColor;
  }
`;

const Title = styled.h2`
  font-size: var(--text-3xl);
  color: var(--brand-blue);
`;

const Lead = styled.p`
  max-width: 34rem;
  font-size: var(--text-md);
  color: var(--text-muted);
`;

const Track = styled.ol`
  position: relative;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-5);

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: var(--space-6);
    padding-left: var(--space-7);
  }
`;

/* Línea guía que se dibuja con el scroll entre los números */
const Rail = styled.div`
  position: absolute;
  top: 27px;
  left: 28px;
  right: 28px;
  height: 2px;
  background: var(--line);

  @media (max-width: 900px) {
    top: 0;
    bottom: 0;
    left: 21px;
    right: auto;
    width: 2px;
    height: auto;
  }
`;

const RailFill = styled(motion.div)`
  position: absolute;
  inset: 0;
  background: var(--brand-orange);
  transform-origin: left center;

  @media (max-width: 900px) {
    transform-origin: center top;
  }
`;

const Step = styled(motion.li)`
  position: relative;

  h3 {
    font-size: var(--text-lg);
    color: var(--brand-blue);
    margin: var(--space-5) 0 var(--space-2);
  }

  p {
    color: var(--text-muted);
  }

  @media (max-width: 900px) {
    h3 {
      margin-top: 0;
    }
  }
`;

const Marker = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);

  .num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    font-family: var(--font-display);
    font-weight: 700;
    color: var(--brand-white);
    background: var(--brand-blue);
    clip-path: polygon(14px 0, 100% 0, 100% 100%, 0 100%, 0 14px);
  }

  .icon {
    display: inline-flex;
    padding: 0 var(--space-2);
    font-size: 1.35rem;
    color: var(--brand-orange);
    background: var(--surface-card);
  }

  @media (max-width: 900px) {
    position: absolute;
    left: calc(-1 * var(--space-7));
    top: -4px;

    .num {
      width: 44px;
      height: 44px;
      font-size: var(--text-sm);
      clip-path: polygon(11px 0, 100% 0, 100% 100%, 0 100%, 0 11px);
    }

    .icon {
      display: none;
    }
  }
`;


const Process = () => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const trackRef = useRef(null);
  const vertical = typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches;
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start 0.85', 'end 0.6'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const railStyle = reduceMotion ? {} : vertical ? { scaleY: progress } : { scaleX: progress };

  return (
    <Section id="process">
      <Inner>
        <Head>
          <div>
            <Eyebrow>{t('process.label')}</Eyebrow>
            <Title>{t('process.title')}</Title>
          </div>
          <Lead>{t('process.lead')}</Lead>
        </Head>

        <Track ref={trackRef}>
          <Rail aria-hidden="true">
            <RailFill style={railStyle} />
          </Rail>
          {STEPS.map(({ key, icon }, i) => (
            <Step
              key={key}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: i * 0.1 }}
            >
              <Marker>
                <span className="num">{String(i + 1).padStart(2, '0')}</span>
                <span className="icon">{React.createElement(icon, { 'aria-hidden': true })}</span>
              </Marker>
              <h3>{t(`process.steps.${key}.title`)}</h3>
              <p>{t(`process.steps.${key}.text`)}</p>
            </Step>
          ))}
        </Track>
      </Inner>
    </Section>
  );
};

export default Process;
