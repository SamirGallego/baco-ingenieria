import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { FaBars, FaXmark, FaPhone } from 'react-icons/fa6';
import company from '../data/company';
import { galleryEnabled } from '../data/gallery';
import logoB from '../assets/logos/svgs/Bwhite.svg';
import logoT from '../assets/logos/svgs/Twhite.svg';

const SECTIONS = [
  { id: 'home', key: 'header.home' },
  { id: 'about', key: 'header.aboutUs' },
  { id: 'services', key: 'header.services' },
  galleryEnabled && { id: 'gallery', key: 'header.gallery' },
  { id: 'process', key: 'header.process' },
  { id: 'faq', key: 'header.faq' },
  { id: 'contact', key: 'header.contact' },
].filter(Boolean);

const Bar = styled.header`
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-h);
  /* Misma retícula que el contenido: contenedor de 1200 px + margen lateral */
  padding-inline: max(var(--gutter), calc((100% - var(--container)) / 2 + var(--gutter)));
  color: var(--brand-white);
  transition:
    background-color var(--dur-slow) var(--ease-out),
    border-color var(--dur-slow) var(--ease-out);
  border-bottom: 1px solid transparent;

  /* Vidrio esmerilado al hacer scroll: deja intuir el contenido debajo */
  &[data-scrolled='true'] {
    background-color: rgba(12, 60, 89, 0.9);
    border-bottom-color: var(--line-inverse);
    backdrop-filter: blur(14px) saturate(140%);
    -webkit-backdrop-filter: blur(14px) saturate(140%);
  }

  @supports not (backdrop-filter: blur(1px)) {
    &[data-scrolled='true'] {
      background-color: var(--blue-950);
    }
  }
`;

const Progress = styled(motion.div)`
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: var(--brand-orange);
  transform-origin: 0 50%;
`;

const LogoLink = styled.a`
  display: flex;
  align-items: center;
  gap: var(--space-4);
  transition: transform var(--dur-slow) var(--ease-out);
  transform-origin: left center;

  [data-scrolled='true'] & {
    transform: scale(0.86);
  }

  .logo-b {
    height: 52px;
    width: auto;
  }

  .logo-t {
    height: 42px;
    width: auto;
  }

  @media (max-width: 576px) {
    gap: var(--space-2);

    .logo-b {
      height: 36px;
    }

    .logo-t {
      height: 30px;
    }
  }
`;

const Nav = styled.nav`
  margin-left: auto;
  margin-right: var(--space-4);

  @media (max-width: 1060px) {
    display: none;
  }
`;

const NavList = styled.ul`
  display: flex;
  gap: 0;
  list-style: none;
`;

const NavLink = styled.a`
  position: relative;
  display: block;
  padding: var(--space-2) var(--space-3);
  font-weight: 500;
  white-space: nowrap;
  color: ${({ $active }) => ($active ? 'var(--brand-white)' : 'var(--text-on-inverse-muted)')};
  transition: color var(--dur-fast) ease;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: var(--brand-white);
    }
  }
`;

/* Subrayado que viaja entre enlaces: indica la sección visible */
const ActiveMark = styled(motion.span)`
  position: absolute;
  left: var(--space-3);
  right: var(--space-3);
  bottom: 2px;
  height: 2px;
  background: var(--brand-orange);
`;

const MenuButton = styled.button`
  display: none;
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: var(--brand-white);

  @media (max-width: 1060px) {
    display: inline-flex;
  }
`;

/* Teléfono visible en pantallas anchas: el contacto directo siempre a mano */
const PhoneLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  height: 40px;
  padding: 0 var(--space-4);
  font-weight: 600;
  white-space: nowrap;
  color: #fff;
  background: var(--action);
  clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
  transition: background-color var(--dur-fast) ease;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      background: var(--action-hover);
    }
  }

  @media (max-width: 1280px) {
    display: none;
  }
`;

const OverlayPhone = styled.a`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-6);
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--brand-white);

  svg {
    color: var(--brand-orange);
  }
`;

const Overlay = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 1001;
  display: flex;
  flex-direction: column;
  padding: var(--space-4) var(--gutter) var(--space-7);
  background: var(--blue-950);
`;

const OverlayTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Right = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-3);
`;

/* Cambio de idioma: muestra el idioma al que se cambia */
const LangToggle = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  height: 36px;
  padding: 0 var(--space-3);
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--brand-white);
  border: 1px solid rgba(242, 242, 242, 0.35);
  transition:
    background-color var(--dur-fast) ease,
    border-color var(--dur-fast) ease;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      background-color: rgba(242, 242, 242, 0.12);
      border-color: var(--brand-white);
    }
  }
`;

const OverlayList = styled.ul`
  list-style: none;
  margin-top: auto;
  display: grid;
  gap: var(--space-2);
`;

const OverlayLink = styled(motion.a)`
  display: block;
  padding: var(--space-2) 0;
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  font-weight: 600;
  color: ${({ $active }) => ($active ? 'var(--brand-orange)' : 'var(--brand-white)')};
`;

const Header = () => {
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const lang = (i18n.resolvedLanguage || i18n.language || 'es').slice(0, 2);
  const otherLang = lang === 'es' ? 'en' : 'es';
  const toggleLang = () => i18n.changeLanguage(otherLang);

  // El atributo lang del documento sigue al idioma elegido (lectores de pantalla, SEO)
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('home');

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Sección activa: la que cruza la franja central de la pantalla
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Menú móvil: bloquea el scroll de fondo y se cierra con Escape
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <Bar data-scrolled={scrolled}>
      <LogoLink href="#home" aria-label="BACO Ingeniería, inicio">
        <img src={logoB} alt="" className="logo-b" width="56" height="52" />
        <img src={logoT} alt="" className="logo-t" width="150" height="42" />
      </LogoLink>

      <Nav aria-label={t('header.navLabel')}>
        <NavList>
          {SECTIONS.map(({ id, key }) => (
            <li key={id}>
              <NavLink
                href={`#${id}`}
                $active={active === id}
                aria-current={active === id ? 'location' : undefined}
              >
                {t(key)}
                {active === id && (
                  <ActiveMark
                    layoutId="nav-active"
                    transition={
                      reduceMotion ? { duration: 0 } : { type: 'spring', duration: 0.45, bounce: 0.15 }
                    }
                  />
                )}
              </NavLink>
            </li>
          ))}
        </NavList>
      </Nav>

      <Right>
        <PhoneLink href={company.phoneHref} aria-label={`${t('header.callUs')}: ${company.phoneDisplay}`}>
          <FaPhone aria-hidden="true" />
          {company.phoneDisplay}
        </PhoneLink>
        <LangToggle type="button" onClick={toggleLang} aria-label={t('header.switchTo')} lang={otherLang}>
          {otherLang.toUpperCase()}
        </LangToggle>
        <MenuButton
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label={t('header.openMenu')}
          aria-expanded={menuOpen}
        >
          <FaBars aria-hidden="true" />
        </MenuButton>
      </Right>

      <Progress style={{ scaleX: progress }} aria-hidden="true" />

      <AnimatePresence>
        {menuOpen && (
          <Overlay
            role="dialog"
            aria-modal="true"
            aria-label={t('header.navLabel')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
          >
            <OverlayTop>
              <LangToggle type="button" onClick={toggleLang} aria-label={t('header.switchTo')} lang={otherLang}>
                {otherLang.toUpperCase()}
              </LangToggle>
              <MenuButton
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t('header.closeMenu')}
                autoFocus
              >
                <FaXmark aria-hidden="true" />
              </MenuButton>
            </OverlayTop>
            <OverlayList>
              {SECTIONS.map(({ id, key }, i) => (
                <li key={id}>
                  <OverlayLink
                    href={`#${id}`}
                    $active={active === id}
                    onClick={() => setMenuOpen(false)}
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.06 + i * 0.05, ease: [0.23, 1, 0.32, 1] }}
                  >
                    {t(key)}
                  </OverlayLink>
                </li>
              ))}
            </OverlayList>
            <OverlayPhone href={company.phoneHref}>
              <FaPhone aria-hidden="true" />
              {company.phoneDisplay}
            </OverlayPhone>
          </Overlay>
        )}
      </AnimatePresence>
    </Bar>
  );
};

export default Header;
