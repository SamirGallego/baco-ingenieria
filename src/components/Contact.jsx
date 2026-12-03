import React, { useState } from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FaPhone, FaEnvelope, FaInstagram, FaFacebookF, FaHashtag } from 'react-icons/fa6';
import Button from './ui/Button';
import company from '../data/company';

const SOCIAL_ICONS = { instagram: FaInstagram, facebook: FaFacebookF };

const EASE_OUT = [0.23, 1, 0.32, 1];
const VIEWPORT = { once: true, margin: '0px 0px -10% 0px' };

const Section = styled.section`
  padding: var(--section-y) 0;
  background: var(--brand-white);
`;

const Inner = styled.div`
  max-width: var(--container);
  margin: 0 auto;
  padding: 0 var(--gutter);
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  gap: clamp(2.5rem, 1rem + 5vw, 6rem);

  @media (max-width: 920px) {
    grid-template-columns: 1fr;
  }
`;

/* ---------- Columna de datos ---------- */
const Info = styled(motion.div)`
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
`;

const Title = styled.h2`
  font-size: var(--text-4xl);
  color: var(--brand-blue);
  margin-bottom: var(--space-4);
`;

const Lead = styled.p`
  max-width: 28rem;
  font-size: var(--text-md);
  color: var(--text-muted);
`;

const Channels = styled.dl`
  display: grid;
  gap: var(--space-5);
`;

const Channel = styled.div`
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: var(--space-4);
  align-items: start;

  dt {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    font-size: 1.1rem;
    color: var(--brand-white);
    background: var(--brand-blue);
    clip-path: polygon(11px 0, 100% 0, 100% 100%, 0 100%, 0 11px);
  }

  dd {
    display: grid;
    gap: var(--space-1);
    padding-top: var(--space-1);
  }

  .label {
    font-size: var(--text-sm);
    color: var(--text-muted);
  }
`;

/* Enlaces con subrayado naranja que se dibuja al pasar el ratón */
const ContactLink = styled.a`
  justify-self: start;
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--brand-blue);
  background: linear-gradient(var(--brand-orange), var(--brand-orange)) 0 100% / 0% 2px no-repeat;
  transition: background-size var(--dur-slow) var(--ease-out);

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      background-size: 100% 2px;
    }
  }
`;

const SocialRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
`;

const Status = styled.p`
  grid-column: 1 / -1;
  padding: var(--space-3) var(--space-4);
  font-size: var(--text-sm);
  color: var(--brand-blue);
  background: var(--blue-100);
  border-left: 3px solid var(--brand-orange);
`;

/* ---------- Formulario ---------- */
const Form = styled(motion.form)`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-5) var(--space-5);
  align-content: start;
  align-self: start;
  padding: clamp(1.5rem, 1rem + 2.5vw, 3rem);
  background: var(--surface-card);
  box-shadow: var(--shadow-md);
  clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 0 100%);

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const Field = styled.div`
  position: relative;
  display: grid;
  gap: var(--space-2);
  grid-column: ${({ $full }) => ($full ? '1 / -1' : 'auto')};

  label {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--brand-blue);
  }

  input,
  textarea {
    width: 100%;
    padding: var(--space-3) 0;
    font-size: var(--text-md);
    color: var(--text-body);
    background: transparent;
    border: 0;
    border-bottom: 1px solid var(--line);
    border-radius: 0;
    outline: none;
  }

  textarea {
    min-height: 120px;
    resize: vertical;
  }

  /* Línea de foco: se dibuja de izquierda a derecha */
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background: var(--brand-orange);
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform var(--dur-slow) var(--ease-out);
  }

  &:focus-within::after {
    transform: scaleX(1);
  }

  &:focus-within label {
    color: var(--orange-600);
  }
`;

const FormFooter = styled.div`
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-start;
  margin-top: var(--space-2);
`;

const EMPTY = { name: '', email: '', phone: '', subject: '', message: '' };

const Contact = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(EMPTY);
  const [sent, setSent] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Sin servidor: abre el correo del visitante con el mensaje ya redactado.
  // Para envío directo, conectar aquí Formspree, EmailJS o un backend propio.
  const handleSubmit = (e) => {
    e.preventDefault();
    const body = t('contact.mailBody', {
      name: formData.name,
      email: formData.email,
      phone: formData.phone || '-',
      message: formData.message,
    });
    window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(
      formData.subject
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
    setFormData(EMPTY);
  };

  return (
    <Section id="contact">
      <Inner>
        <Info
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.7, ease: EASE_OUT }}
        >
          <div>
            <Title>{t('contact.title')}</Title>
            <Lead>{t('contact.lead')}</Lead>
          </div>

          <Channels>
            <Channel>
              <dt>
                <FaPhone aria-hidden="true" />
                <span className="visually-hidden">{t('contact.phoneNumber')}</span>
              </dt>
              <dd>
                <span className="label">{t('contact.phoneNumber')}</span>
                <ContactLink href={company.phoneHref}>{company.phoneDisplay}</ContactLink>
              </dd>
            </Channel>

            <Channel>
              <dt>
                <FaEnvelope aria-hidden="true" />
                <span className="visually-hidden">{t('contact.emailAddress')}</span>
              </dt>
              <dd>
                <span className="label">{t('contact.emailAddress')}</span>
                <ContactLink href={`mailto:${company.email}`}>{company.email}</ContactLink>
              </dd>
            </Channel>

            <Channel>
              <dt>
                <FaHashtag aria-hidden="true" />
                <span className="visually-hidden">{t('contact.social')}</span>
              </dt>
              <dd>
                <span className="label">{t('contact.social')}</span>
                <SocialRow>
                  {company.social.map(({ label, network, href }) => (
                    <ContactLink key={network} href={href} target="_blank" rel="noopener noreferrer">
                      {React.createElement(SOCIAL_ICONS[network], {
                        'aria-hidden': true,
                        style: { display: 'inline', marginRight: 6, verticalAlign: '-2px' },
                      })}
                      {label}
                    </ContactLink>
                  ))}
                </SocialRow>
              </dd>
            </Channel>
          </Channels>
        </Info>

        <Form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.1 }}
        >
          <Field>
            <label htmlFor="contact-name">{t('contact.name')}</label>
            <input id="contact-name" type="text" name="name" autoComplete="name" value={formData.name} onChange={handleChange} required />
          </Field>
          <Field>
            <label htmlFor="contact-email">{t('contact.email')}</label>
            <input id="contact-email" type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} required />
          </Field>
          <Field>
            <label htmlFor="contact-phone">{t('contact.phone')}</label>
            <input id="contact-phone" type="tel" name="phone" autoComplete="tel" value={formData.phone} onChange={handleChange} />
          </Field>
          <Field>
            <label htmlFor="contact-subject">{t('contact.subject')}</label>
            <input id="contact-subject" type="text" name="subject" value={formData.subject} onChange={handleChange} required />
          </Field>
          <Field $full>
            <label htmlFor="contact-message">{t('contact.message')}</label>
            <textarea id="contact-message" name="message" value={formData.message} onChange={handleChange} required />
          </Field>
          {sent && (
            <Status role="status">{t('contact.sent', { email: company.email })}</Status>
          )}
          <FormFooter>
            <Button as="button" type="submit" $variant="dark">
              {t('contact.send')}
            </Button>
          </FormFooter>
        </Form>
      </Inner>
    </Section>
  );
};

export default Contact;
