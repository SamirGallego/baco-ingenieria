import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Wave from 'react-wavify';
import Button from './ui/Button';

// Imágenes en public/images/hero, en WebP a 1024 px (móvil) y 1920 px (escritorio)
const HERO_IMAGES = ['heroimg01', 'heroimg02', 'heroimg03'];
const SLIDE_MS = 8000;
const heroSrcSet = (name) =>
  `/images/hero/${name}-1024.webp 1024w, /images/hero/${name}-1920.webp 1920w`;

/* ---------- Entrada al cargar ----------
 * Una sola secuencia orquestada, con CSS (corre en el compositor aunque
 * el JS siga cargando). El titular solo se desplaza, sin opacidad,
 * para que cuente como pintado desde el primer frame y no retrase el LCP. */
/* Cada palabra del titular sube desde detrás de una máscara */
const wordUp = keyframes`
  from { transform: translateY(105%); }
`;

/* Acercamiento lento sobre la foto activa: da vida sin distraer */
const drift = keyframes`
  from { transform: scale(1.08); }
  to { transform: scale(1); }
`;

const riseFade = keyframes`
  from { opacity: 0; transform: translateY(16px); }
`;

const HeroSection = styled.section`
  position: relative;
  display: flex;
  align-items: center;
  min-height: 100svh;
  padding: calc(var(--header-h) + var(--space-7)) 0 calc(var(--space-9) + var(--space-8));
  color: var(--brand-white);
  background-color: var(--blue-950);
  overflow: hidden;
  isolation: isolate;
`;

const Slides = styled(motion.div)`
  position: absolute;
  inset: -2% 0;
  z-index: -2;
  will-change: transform;
`;

/* Fundido cruzado: la diapositiva entrante aparece encima de la anterior,
 * que sigue opaca debajo, así el fondo nunca queda vacío. */
const Slide = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: ${({ $state }) => ($state === 'hidden' ? 0 : 1)};
  z-index: ${({ $state }) => ({ active: 2, previous: 1, hidden: 0 }[$state])};
  transition: ${({ $state }) =>
    $state === 'active' ? 'opacity 1200ms var(--ease-fade)' : 'none'};
  animation: ${({ $state }) => ($state === 'hidden' ? 'none' : drift)} ${SLIDE_MS + 1200}ms linear both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/* Más denso a la izquierda (donde va el texto), deja ver la foto a la derecha */
const Scrim = styled.div`
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(90deg, rgba(6, 33, 47, 0.92) 0%, rgba(6, 33, 47, 0.72) 45%, rgba(12, 60, 89, 0.35) 100%),
    linear-gradient(0deg, rgba(6, 33, 47, 0.55) 0%, rgba(6, 33, 47, 0) 40%);

  @media (max-width: 768px) {
    background: linear-gradient(180deg, rgba(6, 33, 47, 0.7) 0%, rgba(6, 33, 47, 0.85) 100%);
  }
`;

const Inner = styled(motion.div)`
  width: 100%;
  max-width: var(--container);
  margin: 0 auto;
  padding: 0 var(--gutter);
`;

const Content = styled.div`
  max-width: 46rem;
`;

const Eyebrow = styled.p`
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--accent-on-inverse);
  animation: ${riseFade} 700ms var(--ease-out) 120ms both;

  &::before {
    content: '';
    width: 32px;
    height: 2px;
    background: currentColor;
  }
`;

const Title = styled.h1`
  font-size: var(--text-4xl);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: 0.005em;
  margin-bottom: var(--space-5);
`;

const WordMask = styled.span`
  display: inline-block;
  overflow: hidden;
  vertical-align: top;
  /* Deja sitio a los descendentes (g, p) dentro de la máscara */
  padding-bottom: 0.08em;
  margin-bottom: -0.08em;
`;

const Word = styled.span`
  display: inline-block;
  animation: ${wordUp} 800ms var(--ease-out) both;
  animation-delay: ${({ $i }) => $i * 45}ms;
`;

const Subtitle = styled.p`
  max-width: 34rem;
  font-size: var(--text-lg);
  line-height: var(--leading-snug);
  color: var(--text-on-inverse-muted);
  margin-bottom: var(--space-7);
  animation: ${riseFade} 700ms var(--ease-out) 280ms both;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  animation: ${riseFade} 700ms var(--ease-out) 360ms both;

  @media (max-width: 480px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

/* ---------- Indicadores de diapositiva ----------
 * Barras con progreso: muestran cuál está activa y cuánto falta para la
 * siguiente. Zona táctil de 44 px aunque la barra mida 3 px. */
const Indicators = styled.div`
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-8);
  animation: ${riseFade} 700ms var(--ease-out) 440ms both;
`;

const fill = keyframes`
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
`;

const Indicator = styled.button`
  position: relative;
  width: 44px;
  height: 44px;
  padding: 0;

  &::before,
  &::after {
    content: '';
    position: absolute;
    left: 6px;
    right: 6px;
    top: 50%;
    height: 3px;
    margin-top: -1.5px;
  }

  &::before {
    background: rgba(242, 242, 242, 0.3);
    transition: background-color var(--dur-fast) ease;
  }

  &::after {
    background: var(--brand-orange);
    transform-origin: left center;
    transform: scaleX(${({ $active }) => ($active ? 1 : 0)});
    animation: ${({ $active, $playing }) => ($active && $playing ? fill : 'none')}
      ${SLIDE_MS}ms linear both;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover::before {
      background: rgba(242, 242, 242, 0.55);
    }
  }
`;

const WavesContainer = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 120px;
  pointer-events: none;
`;

const WaveLayer = styled.div`
  position: absolute;
  inset: 0;
  bottom: ${({ $offset }) => $offset}px;
  opacity: ${({ $opacity }) => $opacity};

  svg {
    height: 100%;
  }
`;

const Hero = () => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const [previous, setPrevious] = useState(null);
  const [restReady, setRestReady] = useState(false);
  const [inView, setInView] = useState(true);

  const autoplay = !reduceMotion;

  const goTo = (index) => {
    if (index === current) return;
    setPrevious(current);
    setCurrent(index);
  };

  // Avanza cada 8 s. Cambiar el índice (también al pulsar) reinicia el conteo.
  useEffect(() => {
    if (!autoplay || !restReady) return undefined;
    const id = setTimeout(() => {
      setPrevious(current);
      setCurrent((current + 1) % HERO_IMAGES.length);
    }, SLIDE_MS);
    return () => clearTimeout(id);
  }, [current, autoplay, restReady]);

  // Las otras diapositivas se montan cuando la página ya cargó, para no
  // competir con la imagen principal.
  useEffect(() => {
    const ready = () => setRestReady(true);
    if (document.readyState === 'complete') {
      ready();
      return undefined;
    }
    window.addEventListener('load', ready, { once: true });
    return () => window.removeEventListener('load', ready);
  }, []);

  // Las olas se pausan fuera de pantalla: no gastan CPU mientras no se ven.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const wavesPaused = reduceMotion || !inView;

  // Profundidad al hacer scroll: la foto baja más lento que la página
  // y el texto se aleja un poco. Solo transform y opacity.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', reduceMotion ? '0%' : '22%']);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -80]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const titleWords = t('hero.title').split(' ');

  const slideState = (index) => {
    if (index === current) return 'active';
    if (index === previous) return 'previous';
    return 'hidden';
  };

  return (
    <HeroSection id="home" ref={sectionRef}>
      <Slides style={{ y: photoY }}>
        {HERO_IMAGES.map((name, index) =>
          index === 0 || restReady ? (
            <Slide
              key={name}
              src={`/images/hero/${name}-1920.webp`}
              srcSet={heroSrcSet(name)}
              sizes="100vw"
              alt=""
              width="1920"
              height="1277"
              decoding="async"
              fetchPriority={index === 0 ? 'high' : 'low'}
              $state={slideState(index)}
            />
          ) : null
        )}
      </Slides>
      <Scrim />

      <Inner style={{ y: contentY, opacity: contentOpacity }}>
        <Content>
          <Eyebrow>{t('hero.eyebrow')}</Eyebrow>
          <Title aria-label={t('hero.title')}>
            {titleWords.map((word, i) => (
              <React.Fragment key={`${word}-${i}`}>
                <WordMask aria-hidden="true">
                  <Word $i={i}>{word}</Word>
                </WordMask>
                {i < titleWords.length - 1 && ' '}
              </React.Fragment>
            ))}
          </Title>
          <Subtitle>{t('hero.subtitle')}</Subtitle>

          <Actions>
            <Button href="#contact">{t('hero.cta')}</Button>
            <Button href="#services" $variant="ghost">
              {t('hero.secondaryCta')}
            </Button>
          </Actions>

          <Indicators role="group" aria-label={t('hero.slidesLabel')}>
            {HERO_IMAGES.map((name, index) => (
              <Indicator
                key={`${name}-${index === current ? current : 'idle'}`}
                type="button"
                aria-label={t('hero.slide', { n: index + 1, total: HERO_IMAGES.length })}
                aria-current={index === current ? 'true' : undefined}
                $active={index === current}
                $playing={autoplay && restReady}
                onClick={() => goTo(index)}
              />
            ))}
          </Indicators>
        </Content>
      </Inner>

      <WavesContainer aria-hidden="true">
        <WaveLayer $offset={18} $opacity={0.35}>
          <Wave
            fill="var(--brand-white)"
            paused={wavesPaused}
            options={{ height: 30, amplitude: 22, speed: 0.12, points: 3 }}
          />
        </WaveLayer>
        <WaveLayer $offset={0} $opacity={1}>
          <Wave
            fill="var(--brand-white)"
            paused={wavesPaused}
            options={{ height: 46, amplitude: 18, speed: 0.08, points: 4 }}
          />
        </WaveLayer>
      </WavesContainer>
    </HeroSection>
  );
};

export default Hero;
