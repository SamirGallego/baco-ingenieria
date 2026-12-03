import styled, { css } from 'styled-components';

/*
 * Botón de marca.
 * La forma toma el corte a 45° del logo (la "i" de BACO): dos esquinas
 * opuestas recortadas con clip-path. Es el único gesto decorativo del
 * sistema, así que se reserva para acciones.
 *
 * Variantes:
 *   primary  naranja de acción, texto blanco (4.65:1)
 *   ghost    translúcido, para usar sobre fotos o fondos azules
 *   dark     azul de marca, para fondos claros
 *
 * Uso: <Button href="#contact">…</Button> o <Button as="button" type="submit">…</Button>
 */
const variants = {
  primary: css`
    --btn-bg: var(--action);
    --btn-bg-hover: var(--action-hover);
    --btn-fg: #FFFFFF;
  `,
  ghost: css`
    --btn-bg: rgba(242, 242, 242, 0.14);
    --btn-bg-hover: rgba(242, 242, 242, 0.24);
    --btn-fg: var(--brand-white);
  `,
  dark: css`
    --btn-bg: var(--brand-blue);
    --btn-bg-hover: var(--blue-700);
    --btn-fg: var(--brand-white);
  `,
};

const Button = styled.a`
  ${({ $variant = 'primary' }) => variants[$variant]}

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 48px;
  padding: 0 var(--space-6);
  font-family: var(--font-body);
  font-size: var(--text-md);
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.01em;
  white-space: nowrap;
  color: var(--btn-fg);
  background-color: var(--btn-bg);
  clip-path: polygon(
    var(--chamfer) 0,
    100% 0,
    100% calc(100% - var(--chamfer)),
    calc(100% - var(--chamfer)) 100%,
    0 100%,
    0 var(--chamfer)
  );
  cursor: pointer;
  transition:
    background-color var(--dur-fast) ease,
    transform var(--dur-press) var(--ease-out);

  svg {
    flex-shrink: 0;
    font-size: 1.15em;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      background-color: var(--btn-bg-hover);
    }
  }

  &:active {
    transform: scale(0.97);
  }

  /* clip-path recorta el outline exterior: el foco se dibuja por dentro */
  &:focus-visible {
    outline: 2px solid var(--btn-fg);
    outline-offset: -6px;
  }

  &:disabled,
  &[aria-disabled='true'] {
    opacity: 0.55;
    cursor: not-allowed;
    transform: none;
  }
`;

export default Button;
