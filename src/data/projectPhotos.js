/*
 * Fotos de proyectos por servicio.
 *
 * Para agregar fotos NO hay que tocar código: basta con copiarlas en la
 * carpeta del servicio dentro de src/assets/proyectos/ y volver a publicar.
 *
 *   src/assets/proyectos/bombeo/        → Bombeo y trasiego
 *   src/assets/proyectos/tratamiento/   → Tratamiento de agua
 *   src/assets/proyectos/riego/         → Sistemas de riego
 *   src/assets/proyectos/calentadores/  → Calentadores de agua
 *   src/assets/proyectos/piscinas/      → Equipos para piscina
 *
 * El nombre del archivo se usa como pie de foto:
 *   "planta-condominio-pereira.webp" → "Planta condominio pereira"
 * Las fotos se ordenan por nombre; para fijar el orden, empiece con un número:
 *   "01-planta-condominio.webp", "02-hotel-la-colina.webp"
 *
 * Recomendado: WebP o JPG de unos 1600 px de ancho y menos de 300 KB.
 */

const files = import.meta.glob('../assets/proyectos/*/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  import: 'default',
});

// Carpeta → clave del servicio en las traducciones
const FOLDER_TO_SERVICE = {
  bombeo: 'pumpingSystems',
  tratamiento: 'treatmentPlants',
  riego: 'irrigationSystems',
  calentadores: 'waterHeaters',
  piscinas: 'poolEquipment',
};

const toCaption = (fileName) => {
  const base = fileName
    .replace(/\.[^.]+$/, '') // sin extensión
    .replace(/^\d+[-_ ]*/, '') // sin número de orden inicial
    .replace(/[-_]+/g, ' ')
    .trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : '';
};

const projectPhotos = {};

Object.keys(files)
  .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }))
  .forEach((path) => {
    const [, folder, fileName] = path.match(/proyectos\/([^/]+)\/([^/]+)$/) || [];
    const service = FOLDER_TO_SERVICE[folder];
    if (!service) return;
    (projectPhotos[service] ||= []).push({ src: files[path], caption: toCaption(fileName) });
  });

export default projectPhotos;
