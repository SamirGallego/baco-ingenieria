import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  useReducedMotion,
  animate,
} from 'framer-motion';
import { FaCalendarCheck, FaBoxesStacked, FaUserGear, FaBuilding } from 'react-icons/fa6';

const EASE_OUT = [0.23, 1, 0.32, 1];

const Section = styled.section`
  position: relative;
  padding: var(--section-y) 0;
  background: var(--brand-white);
`;

const Inner = styled.div`
  max-width: var(--container);
  margin: 0 auto;
  padding: 0 var(--gutter);
`;

const Heading = styled(motion.h2)`
  font-size: var(--text-md);
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--brand-orange);
  margin-bottom: var(--space-5);
`;

/* ---------- Declaración principal: se ilumina con el scroll ---------- */
const Statement = styled.p`
  max-width: 22ch;
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 1.1rem + 2.9vw, 3.5rem);
  font-weight: 600;
  line-height: 1.18;
  color: var(--brand-blue);
  margin-bottom: var(--space-9);

  @media (max-width: 768px) {
    max-width: none;
    margin-bottom: var(--space-8);
  }
`;

const RevealWord = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
};

const ScrollStatement = ({ text }) => {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.45'] });
  const words = text.split(' ');

  if (reduceMotion) return <Statement ref={ref}>{text}</Statement>;

  return (
    <Statement ref={ref} aria-label={text}>
      {words.map((word, i) => (
        <React.Fragment key={`${word}-${i}`}>
          <RevealWord progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {word}
          </RevealWord>
          {i < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </Statement>
  );
};

/* ---------- Historia + misión ---------- */
const Columns = styled.div`
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: var(--space-8);
  align-items: start;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: var(--space-7);
  }
`;

const Story = styled(motion.div)`
  display: grid;
  gap: var(--space-5);
  max-width: var(--measure);

  p {
    font-size: var(--text-md);
    line-height: var(--leading-body);
    color: var(--text-body);
  }
`;

/* Tarjeta de misión: esquina superior cortada a 45°, como el logo */
const Mission = styled(motion.aside)`
  padding: var(--space-7) var(--space-6);
  background: var(--brand-blue);
  color: var(--brand-white);
  clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 0 100%);

  h3 {
    font-size: var(--text-xl);
    margin-bottom: var(--space-3);
  }

  p {
    font-size: var(--text-md);
    line-height: var(--leading-body);
    color: var(--text-on-inverse-muted);
  }

  .divider {
    height: 1px;
    margin: var(--space-6) 0;
    background: var(--line-inverse);
  }
`;

const MissionAccent = styled(motion.span)`
  display: block;
  width: 48px;
  height: 3px;
  margin-bottom: var(--space-5);
  background: var(--brand-orange);
  transform-origin: left center;
`;

/* ---------- Cifras ---------- */
const Stats = styled.dl`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-top: var(--space-9);
  border-top: 1px solid var(--line);

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const Stat = styled(motion.div)`
  position: relative;
  display: flex;
  flex-direction: column;
  padding: var(--space-6) var(--space-5) 0 0;

  /* Línea naranja que se dibuja sobre el borde al entrar en pantalla */
  &::before {
    content: '';
    position: absolute;
    top: -1px;
    left: 0;
    width: 100%;
    height: 2px;
    background: var(--brand-orange);
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 900ms var(--ease-out);
    transition-delay: var(--line-delay, 0ms);
  }

  &[data-inview='true']::before {
    transform: scaleX(1);
  }

  dt {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--text-sm);
    color: var(--text-muted);
  }

  dt svg {
    color: var(--brand-orange);
  }

  dd {
    order: -1;
    font-family: var(--font-display);
    font-size: clamp(2.25rem, 1.6rem + 2.6vw, 3.75rem);
    font-weight: 700;
    line-height: 1;
    color: var(--brand-blue);
    margin-bottom: var(--space-3);
    font-variant-numeric: tabular-nums;
  }

  @media (max-width: 900px) {
    padding-bottom: var(--space-6);
  }
`;

const CountUp = ({ from = 0, to, suffix, start }) => {
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(reduceMotion ? to : from);

  useEffect(() => {
    if (!start || reduceMotion) return undefined;
    const controls = animate(from, to, {
      duration: 1.8,
      ease: EASE_OUT,
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [start, from, to, reduceMotion]);

  return (
    <>
      {value}
      {suffix}
    </>
  );
};

/* Cifras verificables, tomadas del catálogo (sin inventar volúmenes) */
const STATS = [
  { icon: FaCalendarCheck, from: 2000, value: 2017, suffix: '', label: 'about.stats.since' },
  { icon: FaBoxesStacked, value: 5, suffix: '', label: 'about.stats.lines' },
  { icon: FaUserGear, value: 4, suffix: '', label: 'about.stats.disciplines' },
  { icon: FaBuilding, value: 3, suffix: '', label: 'about.stats.sectors' },
];

const reveal = {
  hidden: { opacity: 0, y: 24 },
  shown: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE_OUT, delay },
  }),
};

const VIEWPORT = { once: true, margin: '0px 0px -10% 0px' };

const About = () => {
  const { t } = useTranslation();
  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true, margin: '0px 0px -15% 0px' });
  const story = t('about.description').split(/\s*<br\s*\/?>\s*/i);

  return (
    <Section id="about">
      <Inner>
        <Heading variants={reveal} initial="hidden" whileInView="shown" viewport={VIEWPORT}>
          {t('about.title')}
        </Heading>

        <ScrollStatement text={t('about.statement')} />

        <Columns>
          <Story variants={reveal} initial="hidden" whileInView="shown" viewport={VIEWPORT}>
            {story.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </Story>

          <Mission
            variants={reveal}
            initial="hidden"
            whileInView="shown"
            custom={0.12}
            viewport={VIEWPORT}
          >
            <MissionAccent
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.35 }}
            />
            <h3>{t('about.missionTitle')}</h3>
            <p>{t('about.mission')}</p>
            <div className="divider" aria-hidden="true" />
            <h3>{t('about.visionTitle')}</h3>
            <p>{t('about.vision')}</p>
          </Mission>
        </Columns>

        <Stats ref={statsRef}>
          {STATS.map(({ icon, from, value, suffix, label }, i) => (
            <Stat
              key={label}
              data-inview={statsInView}
              style={{ '--line-delay': `${i * 120}ms` }}
              initial={{ opacity: 0, y: 16 }}
              animate={statsInView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: i * 0.08 }}
            >
              <dt>
                {React.createElement(icon, { 'aria-hidden': true })}
                {t(label)}
              </dt>
              <dd>
                <CountUp from={from} to={value} suffix={suffix} start={statsInView} />
              </dd>
            </Stat>
          ))}
        </Stats>
      </Inner>
    </Section>
  );
};

export default About;
