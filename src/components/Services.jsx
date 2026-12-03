import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion';
import {
  FaWater,
  FaSeedling,
  FaHotTubPerson,
  FaPersonSwimming,
  FaArrowRight,
  FaImages,
  FaFaucetDrip,
} from 'react-icons/fa6';
import projectPhotos from '../data/projectPhotos';
import ProjectsModal from './ui/ProjectsModal';
import { Placeholder } from './ui/ImageSlot';
import { getImage } from '../data/siteImages';

import treatmentImg from '../assets/services/treatment.webp';
import irrigationImg from '../assets/services/irrigation.webp';
import heatImg from '../assets/services/heat.webp';
import poolImg from '../assets/services/pool.webp';

const EASE_OUT = [0.23, 1, 0.32, 1];

/* Mismo orden que las líneas del catálogo. Bombeo usa IMG-01 de IMAGENES.md:
   mientras no exista, el marco muestra un recuadro de marca. */
const SERVICES = [
  { key: 'pumpingSystems', icon: FaFaucetDrip, image: getImage('img-01-bombeo'), slot: 'img-01-bombeo' },
  { key: 'treatmentPlants', icon: FaWater, image: treatmentImg },
  { key: 'poolEquipment', icon: FaPersonSwimming, image: poolImg },
  { key: 'waterHeaters', icon: FaHotTubPerson, image: heatImg },
  { key: 'irrigationSystems', icon: FaSeedling, image: irrigationImg },
];

/*
 * Recorrido fijo: la sección mide un alto de pantalla por servicio y el
 * escenario queda fijo y centrado mientras el scroll avanza de uno a otro.
 */
const Section = styled.section`
  position: relative;
  height: ${SERVICES.length * 100}svh;
  background:
    radial-gradient(90% 70% at 85% 50%, rgba(20, 80, 111, 0.55) 0%, rgba(20, 80, 111, 0) 70%),
    var(--blue-950);
  color: var(--brand-white);
`;

const Stage = styled.div`
  position: sticky;
  top: 0;
  height: 100svh;
  display: flex;
  align-items: center;
  padding-top: var(--header-h);
  overflow: hidden;
`;

const Inner = styled.div`
  width: 100%;
  max-width: var(--container);
  margin: 0 auto;
  padding: 0 var(--gutter);
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: clamp(2rem, 1rem + 4vw, 5rem);
  align-items: center;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    gap: var(--space-5);
  }
`;

const Title = styled.h2`
  font-size: var(--text-3xl);
  margin-bottom: var(--space-6);

  @media (max-width: 860px) {
    margin-bottom: var(--space-4);
  }
`;

/* ---------- Lista de servicios con progreso ---------- */
const List = styled.ol`
  list-style: none;
  display: grid;
`;

const Item = styled.li`
  border-top: 1px solid var(--line-inverse);

  &:last-child {
    border-bottom: 1px solid var(--line-inverse);
  }
`;

const ItemButton = styled.button`
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-4);
  width: 100%;
  padding: var(--space-4) 0;
  text-align: left;
  color: ${({ $active }) => ($active ? 'var(--brand-white)' : 'var(--text-on-inverse-muted)')};
  transition: color var(--dur-base) ease;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: var(--brand-white);
    }
  }

  @media (max-width: 860px) {
    gap: var(--space-3);
    padding: var(--space-2) 0;
  }
`;

/* Barra de progreso sobre el borde de cada servicio */
const ItemProgress = styled(motion.span)`
  position: absolute;
  top: -1px;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--brand-orange);
  transform-origin: left center;
`;

const ItemIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  font-size: 1.25rem;
  color: var(--brand-white);
  background: ${({ $active }) => ($active ? 'var(--brand-orange)' : 'rgba(242, 242, 242, 0.08)')};
  clip-path: polygon(11px 0, 100% 0, 100% 100%, 0 100%, 0 11px);
  transition: background-color var(--dur-base) ease;

  @media (max-width: 860px) {
    width: 36px;
    height: 36px;
    font-size: 1rem;
  }
`;

const ItemTitle = styled.span`
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 600;
  line-height: 1.2;

  @media (max-width: 860px) {
    font-size: var(--text-lg);
  }
`;

/* La descripción del servicio activo se despliega (grid 0fr → 1fr) */
const ItemBody = styled.div`
  display: grid;
  grid-template-rows: ${({ $open }) => ($open ? '1fr' : '0fr')};
  transition: grid-template-rows var(--dur-slow) var(--ease-out);

  > div {
    overflow: hidden;
  }

  p {
    max-width: 30rem;
    padding: 0 0 var(--space-5) calc(44px + var(--space-4));
    font-size: var(--text-md);
    line-height: var(--leading-body);
    color: var(--text-on-inverse-muted);
    opacity: ${({ $open }) => ($open ? 1 : 0)};
    transition: opacity var(--dur-slow) var(--ease-out);
  }

  @media (max-width: 860px) {
    p {
      padding-left: 0;
      padding-bottom: var(--space-4);
      font-size: var(--text-base);
    }
  }
`;

/* ---------- Foto ---------- */
const Frame = styled.div`
  position: relative;
  aspect-ratio: 4 / 3.4;
  overflow: hidden;
  background: var(--brand-blue);
  clip-path: polygon(40px 0, 100% 0, 100% calc(100% - 40px), calc(100% - 40px) 100%, 0 100%, 0 40px);

  @media (max-width: 860px) {
    order: -1;
    aspect-ratio: 16 / 9;
    max-height: 24svh;
    width: 100%;
    clip-path: polygon(24px 0, 100% 0, 100% calc(100% - 24px), calc(100% - 24px) 100%, 0 100%, 0 24px);
  }
`;

/* La foto nueva sube como el nivel del agua sobre la anterior */
const Photo = styled(motion.img)`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const PhotoSlot = styled(motion.div)`
  position: absolute;
  inset: 0;
`;

/* ---------- Botón "Ver proyectos": abre el carrusel en un modal ---------- */
const ProjectsButton = styled.button`
  position: absolute;
  right: var(--space-5);
  bottom: var(--space-5);
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 48px;
  padding: 0 var(--space-3) 0 var(--space-5);
  font-weight: 600;
  color: var(--brand-white);
  background: rgba(6, 33, 47, 0.78);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px);
  transition:
    background-color var(--dur-fast) ease,
    transform var(--dur-press) var(--ease-out);

  .count {
    font-family: var(--font-display);
    font-size: var(--text-xs);
    color: var(--text-on-inverse-muted);
  }

  .arrow {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: var(--action);
    clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
  }

  .arrow svg {
    transition: transform var(--dur-base) var(--ease-out);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      background: rgba(6, 33, 47, 0.92);
    }

    &:hover .arrow svg {
      transform: translateX(3px);
    }
  }

  &:active {
    transform: scale(0.97);
  }

  &:focus-visible {
    outline: 2px solid var(--brand-white);
    outline-offset: -5px;
  }

  @media (max-width: 860px) {
    right: var(--space-3);
    bottom: var(--space-3);
    min-height: 44px;
    padding-left: var(--space-4);
    font-size: var(--text-sm);
  }
`;

const ProgressFill = ({ progress, index, total }) => {
  const scaleX = useTransform(progress, (p) => Math.min(Math.max(p * total - index, 0), 1));
  return <ItemProgress style={{ scaleX }} aria-hidden="true" />;
};

const Services = () => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const [active, setActive] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const total = SERVICES.length;

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const next = Math.min(total - 1, Math.max(0, Math.floor(p * total)));
    if (next !== active) {
      setActive(next);
    }
  });

  // Precarga las fotos cuando la página ya cargó: el barrido nunca muestra una a medias
  useEffect(() => {
    const preload = () => SERVICES.forEach(({ image }) => { if (image) new Image().src = image; });
    if (document.readyState === 'complete') {
      preload();
      return undefined;
    }
    window.addEventListener('load', preload, { once: true });
    return () => window.removeEventListener('load', preload);
  }, []);

  // Zoom muy leve de la foto a lo largo de todo el recorrido
  const photoScale = useTransform(scrollYProgress, [0, 1], [1.08, 1]);

  // Clic en un servicio: lleva el scroll al centro de su tramo
  const goTo = (index) => {
    const section = sectionRef.current;
    if (!section) return;
    const travel = section.offsetHeight - window.innerHeight;
    const top = section.offsetTop + travel * ((index + 0.5) / total);
    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  // La foto nueva sube como el nivel del agua sobre la anterior
  const photoMotion = {
    initial: reduceMotion ? { opacity: 0 } : { clipPath: 'inset(100% 0% 0% 0%)' },
    animate: reduceMotion ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)' },
    exit: { opacity: 1, transition: { duration: 0.7 } },
    transition: { duration: 0.7, ease: EASE_OUT },
  };

  const current = SERVICES[active];
  // Fotos de proyectos de la carpeta del servicio (src/assets/proyectos/…)
  const projects = projectPhotos[current.key] || [];
  const currentTitle = t(`services.${current.key}.title`);

  return (
    <Section id="services" ref={sectionRef}>
      <Stage>
        <Inner>
          <div>
            <Title>{t('services.title')}</Title>
            <List>
              {SERVICES.map(({ key, icon }, index) => {
                const isActive = index === active;
                return (
                  <Item key={key}>
                    <ItemButton
                      type="button"
                      $active={isActive}
                      aria-expanded={isActive}
                      onClick={() => goTo(index)}
                    >
                      <ProgressFill progress={scrollYProgress} index={index} total={total} />
                      <ItemIcon $active={isActive}>
                        {React.createElement(icon, { 'aria-hidden': true })}
                      </ItemIcon>
                      <ItemTitle>{t(`services.${key}.title`)}</ItemTitle>
                    </ItemButton>
                    <ItemBody $open={isActive}>
                      <div>
                        <p>{t(`services.${key}.description`)}</p>
                      </div>
                    </ItemBody>
                  </Item>
                );
              })}
            </List>
          </div>

          <Frame>
            <motion.div style={{ position: 'absolute', inset: 0, scale: reduceMotion ? 1 : photoScale }}>
              <AnimatePresence initial={false}>
                {current.image ? (
                  <Photo
                    key={current.key}
                    src={current.image}
                    alt={currentTitle}
                    width="1000"
                    height="667"
                    decoding="async"
                    {...photoMotion}
                  />
                ) : (
                  <PhotoSlot key={current.key} role="img" aria-label={currentTitle} {...photoMotion}>
                    <Placeholder>
                      {React.createElement(current.icon, { 'aria-hidden': true })}
                      {import.meta.env.DEV ? <code>{current.slot}</code> : <small>{t('services.noPhoto')}</small>}
                    </Placeholder>
                  </PhotoSlot>
                )}
              </AnimatePresence>
            </motion.div>
            {projects.length > 0 && (
              <ProjectsButton
                type="button"
                onClick={() => setModalOpen(true)}
                aria-haspopup="dialog"
              >
                <FaImages aria-hidden="true" />
                {t('projects.open')}
                <span className="count" aria-hidden="true">{projects.length}</span>
                <span className="arrow">
                  <FaArrowRight aria-hidden="true" />
                </span>
              </ProjectsButton>
            )}
          </Frame>
        </Inner>
      </Stage>

      <ProjectsModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={currentTitle}
        photos={projects}
      />
    </Section>
  );
};

export default Services;
