import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

export async function extractPdfText(buffer) {
  if (!buffer || buffer.length === 0) {
    throw new Error('Uploaded PDF file is empty.');
  }

  const parsed = await pdfParse(buffer);
  return (parsed?.text || '').trim();
}
