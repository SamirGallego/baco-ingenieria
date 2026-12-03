import React from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FaBoxesStacked, FaScrewdriverWrench, FaCompassDrafting } from 'react-icons/fa6';
import ImageSlot from './ui/ImageSlot';

const EASE_OUT = [0.23, 1, 0.32, 1];

/* Los tres frentes del catálogo: suministro, servicio técnico y proyectos */
const PILLARS = [
  { key: 'supply', icon: FaBoxesStacked, image: 'img-02-suministro' },
  { key: 'service', icon: FaScrewdriverWrench, image: 'img-03-servicio-tecnico' },
  { key: 'projects', icon: FaCompassDrafting, image: 'img-04-proyectos' },
];

/* Sube sobre las olas del Hero, como una franja que conecta portada y contenido */
const Section = styled.section`
  position: relative;
  z-index: 2;
  margin-top: calc(-1 * var(--space-9));
  padding-bottom: var(--space-6);

  @media (max-width: 768px) {
    margin-top: calc(-1 * var(--space-7));
  }
`;

const Inner = styled.div`
  max-width: var(--container);
  margin: 0 auto;
  padding: 0 var(--gutter);
`;

const Grid = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-5);

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }
`;

const Card = styled(motion.li)`
  display: grid;
  grid-template-rows: 170px 1fr;
  overflow: hidden;
  background: var(--surface-card);
  box-shadow: var(--shadow-lg);
  clip-path: polygon(0 0, calc(100% - 28px) 0, 100% 28px, 100% 100%, 0 100%);

  @media (max-width: 900px) {
    grid-template-columns: 140px 1fr;
    grid-template-rows: auto;
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    grid-template-rows: 140px 1fr;
  }
`;

const Media = styled.div`
  position: relative;
  min-height: 140px;
  overflow: hidden;

  img {
    transition: transform 900ms var(--ease-out);
  }

  @media (hover: hover) and (pointer: fine) {
    ${Card}:hover & img {
      transform: scale(1.05);
    }
  }
`;

const Body = styled.div`
  position: relative;
  padding: var(--space-6) var(--space-5) var(--space-5);

  h3 {
    font-size: var(--text-lg);
    color: var(--brand-blue);
    margin-bottom: var(--space-2);
  }

  p {
    font-size: var(--text-base);
    color: var(--text-muted);
  }

  @media (max-width: 900px) {
    padding: var(--space-5);
  }
`;

const Badge = styled.span`
  position: absolute;
  top: -26px;
  left: var(--space-5);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  font-size: 1.3rem;
  color: #fff;
  background: var(--action);
  clip-path: polygon(13px 0, 100% 0, 100% 100%, 0 100%, 0 13px);

  @media (max-width: 900px) {
    position: static;
    width: 40px;
    height: 40px;
    font-size: 1rem;
    margin-bottom: var(--space-3);
    clip-path: polygon(10px 0, 100% 0, 100% 100%, 0 100%, 0 10px);
  }
`;

const Pillars = () => {
  const { t } = useTranslation();

  return (
    <Section aria-label={t('pillars.label')}>
      <Inner>
        <Grid>
          {PILLARS.map(({ key, icon, image }, i) => (
            <Card
              key={key}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -5% 0px' }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: i * 0.08 }}
            >
              <Media>
                <ImageSlot
                  name={image}
                  label={t(`pillars.${key}.title`)}
                  width="800"
                  height="500"
                />
              </Media>
              <Body>
                <Badge>{React.createElement(icon, { 'aria-hidden': true })}</Badge>
                <h3>{t(`pillars.${key}.title`)}</h3>
                <p>{t(`pillars.${key}.text`)}</p>
              </Body>
            </Card>
          ))}
        </Grid>
      </Inner>
    </Section>
  );
};

export default Pillars;
