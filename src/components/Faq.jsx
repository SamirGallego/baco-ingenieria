import React, { useId, useMemo, useState } from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FaPlus, FaWhatsapp, FaPhone } from 'react-icons/fa6';
import Button from './ui/Button';
import { Eyebrow } from './Process';
import company from '../data/company';

const EASE_OUT = [0.23, 1, 0.32, 1];
const VIEWPORT = { once: true, margin: '0px 0px -10% 0px' };

const Section = styled.section`
  padding: var(--section-y) 0;
  background: var(--surface-card);
`;

const Inner = styled.div`
  max-width: var(--container);
  margin: 0 auto;
  padding: 0 var(--gutter);
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: clamp(2rem, 1rem + 4vw, 5rem);
  align-items: start;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const Title = styled.h2`
  font-size: var(--text-3xl);
  color: var(--brand-blue);
  margin-bottom: var(--space-6);
`;

const List = styled.ul`
  list-style: none;
  border-top: 1px solid var(--line);
`;

const Item = styled.li`
  border-bottom: 1px solid var(--line);
`;

const Question = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  width: 100%;
  min-height: 64px;
  padding: var(--space-4) 0;
  text-align: left;
  font-size: var(--text-md);
  font-weight: 600;
  color: var(--brand-blue);

  .sign {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    color: ${({ $open }) => ($open ? '#fff' : 'var(--brand-blue)')};
    background: ${({ $open }) => ($open ? 'var(--action)' : 'var(--blue-100)')};
    clip-path: polygon(9px 0, 100% 0, 100% 100%, 0 100%, 0 9px);
    transition: background-color var(--dur-base) ease, color var(--dur-base) ease;
  }

  .sign svg {
    transform: rotate(${({ $open }) => ($open ? '45deg' : '0deg')});
    transition: transform var(--dur-base) var(--ease-out);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: var(--orange-600);
    }
  }
`;

const Answer = styled.div`
  display: grid;
  grid-template-rows: ${({ $open }) => ($open ? '1fr' : '0fr')};
  transition: grid-template-rows var(--dur-slow) var(--ease-out);

  > div {
    overflow: hidden;
  }

  p {
    max-width: var(--measure);
    padding: 0 calc(36px + var(--space-4)) var(--space-5) 0;
    color: var(--text-body);
    opacity: ${({ $open }) => ($open ? 1 : 0)};
    transition: opacity var(--dur-slow) var(--ease-out);
  }
`;

const Aside = styled(motion.aside)`
  position: sticky;
  top: calc(var(--header-h) + var(--space-5));
  padding: clamp(1.75rem, 1rem + 2vw, 2.75rem);
  color: var(--brand-white);
  background: linear-gradient(150deg, var(--brand-blue) 0%, var(--blue-950) 100%);
  clip-path: polygon(0 0, calc(100% - 36px) 0, 100% 36px, 100% 100%, 0 100%);

  h3 {
    font-size: var(--text-xl);
    margin-bottom: var(--space-3);
  }

  p {
    color: var(--text-on-inverse-muted);
    margin-bottom: var(--space-6);
  }

  .phone {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    margin-top: var(--space-5);
    font-family: var(--font-display);
    font-size: var(--text-lg);
    font-weight: 600;
  }

  .phone svg {
    color: var(--accent-on-inverse);
  }

  @media (max-width: 900px) {
    position: static;
  }
`;

const Faq = () => {
  const { t } = useTranslation();
  const baseId = useId();
  const [open, setOpen] = useState(0);
  const items = t('faq.items', { returnObjects: true });
  const list = useMemo(() => (Array.isArray(items) ? items : []), [items]);

  // Datos estructurados FAQPage: ayudan a que Google muestre las respuestas
  const jsonLd = useMemo(
    () =>
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: list.map(({ q, a }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      }),
    [list]
  );

  const waHref = `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(t('whatsapp.message'))}`;

  return (
    <Section id="faq">
      <Inner>
        <div>
          <Eyebrow>{t('faq.label')}</Eyebrow>
          <Title>{t('faq.title')}</Title>
          <List>
            {list.map(({ q, a }, i) => {
              const isOpen = open === i;
              const qId = `${baseId}-q${i}`;
              const aId = `${baseId}-a${i}`;
              return (
                <Item key={q}>
                  <h3 style={{ font: 'inherit' }}>
                    <Question
                      id={qId}
                      type="button"
                      $open={isOpen}
                      aria-expanded={isOpen}
                      aria-controls={aId}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                    >
                      {q}
                      <span className="sign" aria-hidden="true">
                        <FaPlus />
                      </span>
                    </Question>
                  </h3>
                  <Answer id={aId} role="region" aria-labelledby={qId} $open={isOpen}>
                    <div>
                      <p>{a}</p>
                    </div>
                  </Answer>
                </Item>
              );
            })}
          </List>
        </div>

        <Aside
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.1 }}
        >
          <h3>{t('faq.asideTitle')}</h3>
          <p>{t('faq.asideText')}</p>
          <Button href={waHref} target="_blank" rel="noopener noreferrer">
            <FaWhatsapp aria-hidden="true" />
            {t('faq.asideButton')}
          </Button>
          <div>
            <a className="phone" href={company.phoneHref}>
              <FaPhone aria-hidden="true" />
              {company.phoneDisplay}
            </a>
          </div>
        </Aside>
      </Inner>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </Section>
  );
};

export default Faq;
