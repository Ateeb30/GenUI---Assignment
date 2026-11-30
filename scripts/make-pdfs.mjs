// Writes small, valid dummy PDF manuals into public/manuals/<category>.pdf
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'manuals');
mkdirSync(root, { recursive: true });

const cats = {
  refrigerators: 'Refrigerators',
  freezers: 'Freezers',
  'washing-machines': 'Washing Machines',
  'air-conditioners': 'Air Conditioners',
  'led-tv': 'LED TV',
  'small-appliances': 'Small Appliances',
  'kitchen-appliances': 'Kitchen Appliance',
  'microwave-ovens': 'Microwave Ovens',
  'commercial-ac': 'Commercial Air Conditioners',
  laptops: 'Laptops',
};

function pdf(lines) {
  const text = lines.map((l, i) => `BT /F1 ${i === 0 ? 20 : 12} Tf 72 ${720 - i * 28} Td (${l.replace(/[()\\]/g, '')}) Tj ET`).join('\n');
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${Buffer.byteLength(text)} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let out = '%PDF-1.4\n';
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(out));
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(out);
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return out;
}

for (const [slug, name] of Object.entries(cats)) {
  writeFileSync(join(root, `${slug}.pdf`), pdf([`${name} - User Manual (dummy)`, 'Research prototype for an IBA HCI study.', 'Not affiliated with Haier. This file contains no real manual content.']));
}
console.log(`Wrote ${Object.keys(cats).length} dummy PDFs to ${root}`);
