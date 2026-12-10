import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import sharp from 'sharp';

const source = 'public';
const output = 'dist';
const imageTypes = {
  hero: { widths: [400, 640, 768, 960, 1260], quality: 83 },
  gallery: { widths: [320, 480, 640, 960, 1280], quality: 84 },
  mobile: { widths: [160, 240, 320, 480, 540], quality: 84 },
  map: { widths: [320, 480, 640], quality: 82 },
};

async function responsiveImage(tag, type) {
  const [, src] = tag.match(/\bsrc="([^"]+)"/);
  const { widths, quality } = imageTypes[type];
  const image = sharp(join(source, src));
  const { width } = await image.metadata();
  const candidates = [...new Set(widths.map((size) => Math.min(size, width)))];

  const versions = await Promise.all(candidates.map(async (size) => {
    const data = await image.clone().resize({ width: size }).webp({ quality }).toBuffer();
    const hash = createHash('sha256').update(data).digest('hex').slice(0, 12);
    const name = `${basename(src, '.webp')}-${size}.${hash}.webp`;
    await writeFile(join(output, 'optimized', name), data);
    return `/optimized/${name}`;
  }));

  const srcset = versions.map((url, index) => `${url} ${candidates[index]}w`).join(', ');
  const fallback = versions[1] ?? versions[0];
  return tag.replace(/ data-image="[^"]+"/, '').replace(
    `src="${src}"`, `src="${fallback}" srcset="${srcset}"`,
  );
}

await rm(output, { force: true, recursive: true });
await cp(source, output, { recursive: true });
await mkdir(join(output, 'optimized'));

const [template, styles, studio] = await Promise.all(
  ['index.html', 'styles.css', 'studio.css'].map((file) => readFile(join(source, file), 'utf8')),
);

const imageTags = [...template.matchAll(/<img\b[^>]*\bdata-image="([^"]+)"[^>]*>/g)];
const renderedTags = await Promise.all(imageTags.map(([tag, type]) => responsiveImage(tag, type)));

let html = template;
imageTags.forEach(([tag], index) => {
  html = html.replace(tag, renderedTags[index]);
});

// The homepage includes both small stylesheets in its first response.
html = html.replace(
  /<link rel="stylesheet" href="\/styles\.css">\s*<link rel="stylesheet" href="\/studio\.css">/,
  () => `<style>\n${styles}\n${studio}</style>`,
);
// Keep each small module isolated and avoid two requests on the single-page site.
for (const file of ['site.js', 'portfolio.js']) {
  const script = await readFile(join(source, file), 'utf8');
  html = html.replace(
    `<script type="module" src="/${file}"></script>`,
    () => `<script type="module">\n${script.replace(/<\/script/gi, '<\\/script')}</script>`,
  );
}

await writeFile(join(output, 'index.html'), html);
