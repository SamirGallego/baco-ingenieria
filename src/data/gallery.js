/*
 * Galería de proyectos por línea de servicio (sección "Proyectos").
 *
 * Usa las mismas fotos que el botón "Ver proyectos" de Servicios:
 * src/assets/proyectos/<carpeta>/  (ver projectPhotos.js e IMAGENES.md).
 *
 * - En producción, una línea sin fotos no aparece; si ninguna tiene fotos,
 *   la sección y su enlace del menú se ocultan.
 * - En desarrollo (npm run dev), las líneas vacías muestran recuadros de
 *   marca con la ruta esperada, para revisar el diseño antes de tener fotos.
 */
import projectPhotos from './projectPhotos';

/* Mismo orden que Servicios y que el catálogo */
export const GALLERY_THEMES = [
  { key: 'pumpingSystems', folder: 'bombeo' },
  { key: 'treatmentPlants', folder: 'tratamiento' },
  { key: 'poolEquipment', folder: 'piscinas' },
  { key: 'waterHeaters', folder: 'calentadores' },
  { key: 'irrigationSystems', folder: 'riego' },
];

const DEV_PLACEHOLDERS = 6;

export const galleryThemes = GALLERY_THEMES.map((theme) => {
  const photos = projectPhotos[theme.key] || [];
  if (photos.length) return { ...theme, photos, placeholder: false };
  if (!import.meta.env.DEV) return null;
  return {
    ...theme,
    placeholder: true,
    photos: Array.from({ length: DEV_PLACEHOLDERS }, (_, i) => ({
      src: null,
      caption: `proyectos/${theme.folder}/0${i + 1}-nombre-del-proyecto.webp`,
    })),
  };
}).filter(Boolean);

export const galleryEnabled = galleryThemes.length > 0;
