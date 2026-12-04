// Convierte las fotos 360° del equipo en archivos livianos para la tienda.
//
// Uso:  npm run fotos360            (lee la carpeta fotos360/)
//       npm run fotos360 -- otra/carpeta
//
// Dentro, una subcarpeta por prenda y color, con el nombre que indica /estudio-360
// (por ejemplo fotos360/2-rojo-burdeos/). Las fotos se ordenan por nombre de archivo;
// la primera debe ser el frente. Resultado: public/fotos/360/<carpeta>/01.webp, 02.webp…
// y src/data/spin360.json con cuántas fotos tiene cada prenda.
import { readdir, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(process.argv[2] || 'fotos360');
const out = path.resolve('public/fotos/360');
const manifestPath = path.resolve('src/data/spin360.json');
const IMG = /\.(jpe?g|png|webp|heic|heif)$/i;
const KEY = /^\d+-[a-z0-9-]+$/;

const manifest = JSON.parse(await readFile(manifestPath, 'utf8').catch(() => '{}'));
const folders = (await readdir(root, { withFileTypes: true })).filter((d) => d.isDirectory());
if (!folders.length) {
  console.error(`No hay subcarpetas en ${root}. Crea una por prenda, por ejemplo ${root}/2-rojo-burdeos/`);
  process.exit(1);
}

for (const dir of folders) {
  const key = dir.name.toLowerCase();
  if (!KEY.test(key)) { console.warn(`Saltada: "${dir.name}" no tiene la forma número-color (ej. 2-rojo-burdeos)`); continue; }
  const files = (await readdir(path.join(root, dir.name)))
    .filter((f) => IMG.test(f))
    .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
  if (files.length < 4) { console.warn(`Saltada: ${key} tiene ${files.length} fotos (mínimo 4, recomendado 12)`); continue; }

  const dest = path.join(out, key);
  await rm(dest, { recursive: true, force: true });
  await mkdir(dest, { recursive: true });
  for (const [i, f] of files.entries()) {
    await sharp(path.join(root, dir.name, f))
      .rotate() // respeta la orientación del celular
      .resize({ width: 800, height: 1000, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join(dest, `${String(i + 1).padStart(2, '0')}.webp`));
  }
  manifest[key] = files.length;
  console.log(`${key}: ${files.length} fotos`);
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b, 'es', { numeric: true })));
await writeFile(manifestPath, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`Listo: ${Object.keys(sorted).length} prendas con giro en src/data/spin360.json`);
