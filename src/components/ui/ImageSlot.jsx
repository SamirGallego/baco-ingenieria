import React from 'react';
import styled from 'styled-components';
import { getImage } from '../../data/siteImages';

/*
 * Lugar reservado para una imagen de IMAGENES.md.
 * Con archivo: <img> normal. Sin archivo: recuadro de marca (azul con
 * trama diagonal); en desarrollo además muestra el código pendiente.
 */
const Img = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const Placeholder = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  width: 100%;
  height: 100%;
  padding: var(--space-4);
  text-align: center;
  color: rgba(242, 242, 242, 0.7);
  background:
    repeating-linear-gradient(135deg, rgba(242, 242, 242, 0.05) 0 2px, transparent 2px 14px),
    radial-gradient(120% 90% at 80% 10%, var(--blue-700) 0%, var(--brand-blue) 55%, var(--blue-950) 100%);

  svg {
    font-size: clamp(2rem, 1.5rem + 2vw, 3.5rem);
    color: var(--orange-300);
    opacity: 0.85;
  }

  code {
    font-family: var(--font-display);
    font-size: var(--text-xs);
    letter-spacing: 0.06em;
    padding: var(--space-1) var(--space-2);
    color: var(--brand-white);
    background: rgba(216, 56, 42, 0.85);
  }

  small {
    max-width: 26ch;
    font-size: var(--text-xs);
  }
`;

const ImageSlot = ({ name, alt = '', icon, label, className, width, height, loading = 'lazy' }) => {
  const src = getImage(name);

  if (src) {
    return (
      <Img
        className={className}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
      />
    );
  }

  return (
    <Placeholder className={className} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
      {icon && React.createElement(icon, { 'aria-hidden': true })}
      {import.meta.env.DEV && (
        <>
          <code>{name}</code>
          {label && <small>{label}</small>}
        </>
      )}
    </Placeholder>
  );
};

export default ImageSlot;
