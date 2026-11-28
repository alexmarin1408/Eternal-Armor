// Genera las imágenes originales (SVG) de las camisetas de Eternal Armor.
// Uso: node frontend/scripts/generar-imagenes.mjs
// Todas las imágenes tienen la misma relación de aspecto 4:5 (800 x 1000).
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const salida = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'img', 'productos');
mkdirSync(salida, { recursive: true });

// Colores de tela disponibles
const telas = {
  negro: { base: '#1b1b1c', borde: '#000000', tinta: '#f2f2f2' },
  blanco: { base: '#f8f8f6', borde: '#cfcfcf', tinta: '#111111' },
  gris: { base: '#8d8f92', borde: '#6c6e71', tinta: '#111111' },
};

// Silueta de camiseta vista plana (regular y oversize)
const siluetas = {
  regular:
    'M330 150 Q400 215 470 150 L600 185 L720 330 L640 392 L592 350 L598 862 Q400 878 202 862 L208 350 L160 392 L80 330 L200 185 Z',
  oversize:
    'M325 150 Q400 220 475 150 L625 190 L755 360 L665 420 L620 380 L626 870 Q400 888 174 870 L180 380 L135 420 L45 360 L175 190 Z',
};

// Estampados: cada uno devuelve SVG para la vista frontal y la espalda
const estampados = {
  liso: () => ({ frente: '', espalda: '' }),
  escudo: (t) => ({
    frente: `<path d="M400 300 L470 325 L465 410 Q455 460 400 490 Q345 460 335 410 L330 325 Z" fill="none" stroke="${t}" stroke-width="10"/>
      <text x="400" y="425" text-anchor="middle" font-family="Georgia, serif" font-size="70" font-weight="700" fill="${t}">EA</text>`,
    espalda: `<text x="400" y="330" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" letter-spacing="12" font-weight="700" fill="${t}">ETERNAL ARMOR</text>`,
  }),
  monograma: (t) => ({
    frente: `<text x="470" y="320" text-anchor="middle" font-family="Georgia, serif" font-size="58" font-weight="700" fill="${t}">EA</text>`,
    espalda: `<text x="400" y="560" text-anchor="middle" font-family="Georgia, serif" font-size="260" font-weight="700" fill="${t}">EA</text>`,
  }),
  palabra: (t) => ({
    frente: `<text x="400" y="440" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="62" font-weight="900" letter-spacing="4" fill="${t}">ETERNAL</text>
      <text x="400" y="510" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="62" font-weight="900" letter-spacing="4" fill="${t}">ARMOR</text>`,
    espalda: `<text x="400" y="300" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" letter-spacing="10" fill="${t}">MEDELLÍN · COL</text>`,
  }),
  calle: (t) => ({
    frente: `<rect x="300" y="340" width="200" height="120" fill="none" stroke="${t}" stroke-width="8"/>
      <text x="400" y="420" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="54" font-weight="900" fill="${t}">CLL 10</text>`,
    espalda: `<text x="400" y="330" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" letter-spacing="8" font-weight="700" fill="${t}">CALLE 10 · EA</text>`,
  }),
  franjas: (t) => ({
    frente: [0, 1, 2].map((i) => `<rect x="215" y="${520 + i * 46}" width="378" height="20" fill="${t}"/>`).join(''),
    espalda: `<text x="400" y="330" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" letter-spacing="12" font-weight="700" fill="${t}">HIERRO</text>`,
  }),
  luna: (t) => ({
    frente: `<circle cx="400" cy="400" r="78" fill="${t}"/><circle cx="430" cy="380" r="70" fill="currentColor"/>
      <text x="400" y="540" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" letter-spacing="5" font-weight="700" fill="${t}">GUARDIA NOCTURNA</text>`,
    espalda: `<text x="400" y="330" text-anchor="middle" font-family="Georgia, serif" font-size="40" font-style="italic" fill="${t}">vigila la noche</text>`,
  }),
  concreto: (t) => ({
    frente: Array.from({ length: 4 }, (_, f) =>
      Array.from({ length: 4 }, (_, c) => `<rect x="${310 + c * 46}" y="${320 + f * 46}" width="38" height="38" fill="${(f + c) % 2 ? t : 'none'}" stroke="${t}" stroke-width="3"/>`).join('')
    ).join(''),
    espalda: `<text x="400" y="330" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" letter-spacing="10" font-weight="700" fill="${t}">CONCRETO</text>`,
  }),
};

const productos = [
  { slug: 'armadura-basica-negra', tela: 'negro', corte: 'regular', estampado: 'liso' },
  { slug: 'escudo-blanco', tela: 'blanco', corte: 'regular', estampado: 'escudo' },
  { slug: 'monograma-gris', tela: 'gris', corte: 'regular', estampado: 'monograma' },
  { slug: 'medianoche-oversize', tela: 'negro', corte: 'oversize', estampado: 'palabra' },
  { slug: 'calle-10', tela: 'blanco', corte: 'oversize', estampado: 'calle' },
  { slug: 'hierro-gris', tela: 'gris', corte: 'regular', estampado: 'franjas' },
  { slug: 'guardia-nocturna', tela: 'negro', corte: 'regular', estampado: 'luna' },
  { slug: 'concreto', tela: 'gris', corte: 'oversize', estampado: 'concreto' },
];

function camisetaSVG({ tela, corte, estampado }, vista) {
  const t = telas[tela];
  const arte = estampados[estampado](t.tinta)[vista];
  // En la espalda el cuello sube (curva menos profunda)
  const cuello = vista === 'frente' ? 'M330 150 Q400 215 470 150' : 'M330 150 Q400 178 470 150';
  const path = siluetas[corte];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000" color="${t.base}">
  <defs>
    <linearGradient id="fondo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#efefef"/><stop offset="1" stop-color="#dedede"/>
    </linearGradient>
    <linearGradient id="luz" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".14"/>
      <stop offset=".55" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".16"/>
    </linearGradient>
    <clipPath id="tela"><path d="${path}"/></clipPath>
  </defs>
  <rect width="800" height="1000" fill="url(#fondo)"/>
  <ellipse cx="400" cy="905" rx="250" ry="26" fill="#000" opacity=".12"/>
  <path d="${path}" fill="${t.base}" stroke="${t.borde}" stroke-width="3" stroke-linejoin="round"/>
  <g clip-path="url(#tela)">
    ${arte}
    <path d="M300 250 Q290 560 320 860 M500 250 Q512 560 480 860" stroke="#000" stroke-opacity=".06" stroke-width="18" fill="none"/>
    <rect width="800" height="1000" fill="url(#luz)"/>
  </g>
  <path d="${cuello}" fill="none" stroke="${t.borde}" stroke-width="16" stroke-linecap="round"/>
</svg>`;
}

for (const producto of productos) {
  for (const vista of ['frente', 'espalda']) {
    writeFileSync(join(salida, `${producto.slug}-${vista}.svg`), camisetaSVG(producto, vista));
  }
}
console.log(`Generadas ${productos.length * 2} imágenes en ${salida}`);
