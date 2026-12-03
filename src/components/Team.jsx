import React from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FaGears, FaFlask, FaHelmetSafety, FaMicrochip, FaHouse, FaStore, FaIndustry, FaUsersGear } from 'react-icons/fa6';
import ImageSlot from './ui/ImageSlot';
import { Eyebrow } from './Process';

const EASE_OUT = [0.23, 1, 0.32, 1];
const VIEWPORT = { once: true, margin: '0px 0px -10% 0px' };

/* Áreas del equipo según el catálogo */
const DISCIPLINES = [
  { key: 'mechanical', icon: FaGears },
  { key: 'chemical', icon: FaFlask },
  { key: 'civil', icon: FaHelmetSafety },
  { key: 'automation', icon: FaMicrochip },
];

const SECTORS = [
  { key: 'residential', icon: FaHouse },
  { key: 'commercial', icon: FaStore },
  { key: 'industrial', icon: FaIndustry },
];

const Section = styled.section`
  padding: var(--section-y) 0;
  background: var(--brand-white);
`;

const Inner = styled.div`
  max-width: var(--container);
  margin: 0 auto;
  padding: 0 var(--gutter);
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: var(--space-6);
  align-items: stretch;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

/* Panel azul: foto del equipo arriba, texto y sectores abajo */
const Panel = styled(motion.div)`
  display: grid;
  grid-template-rows: 210px 1fr;
  overflow: hidden;
  color: var(--brand-white);
  background: var(--brand-blue);
  clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 0 100%);

  @media (max-width: 560px) {
    grid-template-rows: 190px 1fr;
  }
`;

const PanelMedia = styled.div`
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(12, 60, 89, 0) 50%, var(--brand-blue) 100%);
  }
`;

const PanelBody = styled.div`
  padding: var(--space-6) clamp(1.5rem, 1rem + 2vw, 2.5rem) clamp(1.5rem, 1rem + 2vw, 2.5rem);

  h2 {
    font-size: var(--text-3xl);
    margin-bottom: var(--space-4);
  }

  > p {
    color: var(--text-on-inverse-muted);
    font-size: var(--text-md);
    margin-bottom: var(--space-6);
  }

  h3 {
    font-family: var(--font-body);
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--brand-white);
    margin-bottom: var(--space-3);
  }
`;

const Chips = styled.ul`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);

  li {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-4);
    font-weight: 600;
    background: rgba(242, 242, 242, 0.1);
    border: 1px solid var(--line-inverse);
  }

  svg {
    color: var(--accent-on-inverse);
  }
`;

const Disciplines = styled.ul`
  list-style: none;
  align-self: center;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const Discipline = styled(motion.li)`
  position: relative;
  display: grid;
  align-content: start;
  gap: var(--space-3);
  padding: var(--space-6) var(--space-5);
  background: var(--surface-card);
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--dur-base) var(--ease-out);

  /* Barra naranja que crece al pasar el ratón */
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: var(--brand-orange);
    transform: scaleY(0.25);
    transform-origin: center top;
    transition: transform var(--dur-slow) var(--ease-out);
  }

  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    font-size: 1.25rem;
    color: var(--brand-blue);
    background: var(--blue-100);
    clip-path: polygon(12px 0, 100% 0, 100% 100%, 0 100%, 0 12px);
  }

  h3 {
    font-size: var(--text-lg);
    color: var(--brand-blue);
  }

  p {
    color: var(--text-muted);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      box-shadow: var(--shadow-md);
    }

    &:hover::before {
      transform: scaleY(1);
    }
  }
`;

const Team = () => {
  const { t } = useTranslation();

  return (
    <Section id="team">
      <Inner>
        <Panel
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.7, ease: EASE_OUT }}
        >
          <PanelMedia>
            <ImageSlot
              name="img-05-equipo"
              icon={FaUsersGear}
              alt={t('team.title')}
              label={t('team.label')}
              width="1200"
              height="700"
            />
          </PanelMedia>
          <PanelBody>
            <Eyebrow $inverse>{t('team.label')}</Eyebrow>
            <h2>{t('team.title')}</h2>
            <p>{t('team.lead')}</p>
            <h3>{t('team.sectorsTitle')}</h3>
            <Chips>
              {SECTORS.map(({ key, icon }) => (
                <li key={key}>
                  {React.createElement(icon, { 'aria-hidden': true })}
                  {t(`team.sectors.${key}`)}
                </li>
              ))}
            </Chips>
          </PanelBody>
        </Panel>

        <Disciplines>
          {DISCIPLINES.map(({ key, icon }, i) => (
            <Discipline
              key={key}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.1 + i * 0.08 }}
            >
              <span className="icon">{React.createElement(icon, { 'aria-hidden': true })}</span>
              <h3>{t(`team.disciplines.${key}.title`)}</h3>
              <p>{t(`team.disciplines.${key}.text`)}</p>
            </Discipline>
          ))}
        </Disciplines>
      </Inner>
    </Section>
  );
};

export default Team;
