import React from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaPhone,
  FaFilePdf,
  FaEnvelope,
  FaClock,
  FaArrowUp,
} from 'react-icons/fa6';
import logoB from '../assets/logos/svgs/Bwhite.svg';
import logoT from '../assets/logos/svgs/Twhite.svg';

import company from '../data/company';

const SOCIAL_ICONS = { instagram: FaInstagram, facebook: FaFacebookF };
const SOCIAL = [
  ...company.social.map(({ label, network, href }) => ({ label, href, icon: SOCIAL_ICONS[network] })),
  { label: 'WhatsApp', href: `https://wa.me/${company.whatsapp}`, icon: FaWhatsapp },
];

const SERVICE_KEYS = ['pumpingSystems', 'treatmentPlants', 'poolEquipment', 'waterHeaters', 'irrigationSystems'];

const Wrap = styled.footer`
  position: relative;
  padding: var(--section-y) 0 var(--space-6);
  color: var(--text-on-inverse-muted);
  background: var(--blue-950);
  overflow: hidden;
`;

const Inner = styled.div`
  position: relative;
  max-width: var(--container);
  margin: 0 auto;
  padding: 0 var(--gutter);
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr 1.2fr;
  gap: var(--space-7);

  @media (max-width: 960px) {
    grid-template-columns: 1fr 1fr;
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const Brand = styled.div`
  display: grid;
  gap: var(--space-5);
  align-content: start;

  p {
    max-width: 22rem;
    line-height: var(--leading-body);
  }
`;

const Logo = styled.a`
  display: flex;
  align-items: center;
  gap: var(--space-3);

  .logo-b {
    height: 48px;
    width: auto;
  }

  .logo-t {
    height: 38px;
    width: auto;
  }
`;

const Social = styled.ul`
  display: flex;
  gap: var(--space-2);
  list-style: none;
`;

const SocialLink = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: var(--brand-white);
  background: rgba(242, 242, 242, 0.08);
  clip-path: polygon(11px 0, 100% 0, 100% 100%, 0 100%, 0 11px);
  transition: background-color var(--dur-fast) ease;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      background: var(--action);
    }
  }
`;

const ColTitle = styled.h3`
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--brand-white);
  margin-bottom: var(--space-5);
`;

const Links = styled.ul`
  display: grid;
  gap: var(--space-3);
  list-style: none;

  a {
    color: var(--text-on-inverse-muted);
    background: linear-gradient(var(--brand-orange), var(--brand-orange)) 0 100% / 0% 1px no-repeat;
    padding-bottom: 2px;
    transition:
      color var(--dur-fast) ease,
      background-size var(--dur-slow) var(--ease-out);
  }

  @media (hover: hover) and (pointer: fine) {
    a:hover {
      color: var(--brand-white);
      background-size: 100% 1px;
    }
  }
`;

const ContactList = styled.ul`
  display: grid;
  gap: var(--space-4);
  list-style: none;

  li {
    display: grid;
    grid-template-columns: 18px 1fr;
    gap: var(--space-3);
    align-items: start;
  }

  svg {
    margin-top: 0.3em;
    color: var(--brand-orange);
  }

  a {
    color: inherit;
  }

  @media (hover: hover) and (pointer: fine) {
    a:hover {
      color: var(--brand-white);
    }
  }
`;

const Bottom = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-top: var(--space-8);
  padding-top: var(--space-5);
  border-top: 1px solid var(--line-inverse);
  font-size: var(--text-sm);

  nav {
    display: flex;
    gap: var(--space-5);
  }

  nav a {
    color: var(--text-on-inverse-muted);
  }

  @media (hover: hover) and (pointer: fine) {
    nav a:hover {
      color: var(--brand-white);
    }
  }
`;

const ToTop = styled.a`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--brand-white);
  font-weight: 600;

  svg {
    transition: transform var(--dur-base) var(--ease-out);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover svg {
      transform: translateY(-3px);
    }
  }
`;

const Footer = () => {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <Wrap>
      <Inner>
        <Grid>
          <Brand>
            <Logo href="#home" aria-label="BACO Ingeniería, inicio">
              <img src={logoB} alt="" className="logo-b" width="52" height="48" />
              <img src={logoT} alt="" className="logo-t" width="136" height="38" />
            </Logo>
            <p>{t('footer.tagline')}</p>
            <Social>
              {SOCIAL.map(({ label, href, icon }) => (
                <li key={label}>
                  <SocialLink href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    {React.createElement(icon, { 'aria-hidden': true })}
                  </SocialLink>
                </li>
              ))}
            </Social>
          </Brand>

          <div>
            <ColTitle>{t('footer.quickLinks')}</ColTitle>
            <Links>
              <li><a href="#home">{t('header.home')}</a></li>
              <li><a href="#about">{t('header.aboutUs')}</a></li>
              <li><a href="#services">{t('header.services')}</a></li>
              <li><a href="#process">{t('header.process')}</a></li>
              <li><a href="#faq">{t('header.faq')}</a></li>
              <li><a href="#contact">{t('header.contact')}</a></li>
            </Links>
          </div>

          <div>
            <ColTitle>{t('header.services')}</ColTitle>
            <Links>
              {SERVICE_KEYS.map((key) => (
                <li key={key}>
                  <a href="#services">{t(`services.${key}.title`)}</a>
                </li>
              ))}
            </Links>
          </div>

          <div>
            <ColTitle>{t('header.contact')}</ColTitle>
            <ContactList>
              <li>
                <FaPhone aria-hidden="true" />
                <a href={company.phoneHref}>{company.phoneDisplay}</a>
              </li>
              <li>
                <FaEnvelope aria-hidden="true" />
                <a href={`mailto:${company.email}`}>{company.email}</a>
              </li>
              <li>
                <FaFilePdf aria-hidden="true" />
                <a href="/files/catalogo-baco-ingenieria.pdf" download>{t('footer.catalog')}</a>
              </li>
              <li>
                <FaClock aria-hidden="true" />
                <span>{t('footer.hours')}</span>
              </li>
            </ContactList>
          </div>
        </Grid>

        <Bottom>
          <span>{t('footer.rights', { year })}</span>
          <nav aria-label={t('footer.legal')}>
            <a href="#">{t('footer.privacy')}</a>
            <a href="#">{t('footer.terms')}</a>
          </nav>
          <ToTop href="#home">
            {t('footer.toTop')}
            <FaArrowUp aria-hidden="true" />
          </ToTop>
        </Bottom>
      </Inner>
    </Wrap>
  );
};

export default Footer;
