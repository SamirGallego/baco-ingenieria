/*
 * Imágenes nuevas del sitio (ver IMAGENES.md en la raíz del proyecto).
 *
 * Basta con copiar el archivo en src/assets/generadas/ con el nombre exacto
 * indicado (p. ej. "img-01-bombeo.webp") y aparece solo en su lugar.
 * Mientras falte, el sitio muestra un recuadro de marca; en desarrollo
 * (npm run dev) ese recuadro indica el código de la imagen pendiente.
 */
const files = import.meta.glob('../assets/generadas/*.{webp,jpg,jpeg,png,avif}', {
  eager: true,
  import: 'default',
});

const byName = {};
Object.entries(files).forEach(([path, src]) => {
  const name = path.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase();
  byName[name] = src;
});

export const getImage = (name) => byName[name.toLowerCase()] || null;
