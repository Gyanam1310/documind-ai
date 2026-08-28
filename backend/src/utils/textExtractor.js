import fs from 'fs/promises';
import path from 'path';
import pdfParse from 'pdf-parse';

/**
 * Extract raw text from uploaded files.
 * Supports PDF, Markdown (.md), and plain text (.txt) files.
 *
 * @param {string} filePath - Absolute path to the uploaded file
 * @param {string} mimeType - MIME type of the file
 * @returns {Promise<string>} - Extracted text content
 */
async function extractText(filePath, mimeType) {
  const ext = path.extname(filePath).toLowerCase();

  if (mimeType === 'application/pdf' || ext === '.pdf') {
    return extractFromPDF(filePath);
  }

  if (
    mimeType === 'text/markdown' ||
    ext === '.md' ||
    mimeType === 'text/plain' ||
    ext === '.txt'
  ) {
    return extractFromText(filePath);
  }

  throw new Error(`Unsupported file type: ${mimeType || ext}`);
}

/**
 * Extract text from a PDF file using pdf-parse.
 */
async function extractFromPDF(filePath) {
  const buffer = await fs.readFile(filePath);
  const data = await pdfParse(buffer);

  if (!data.text || data.text.trim().length === 0) {
    throw new Error('PDF appears to be empty or contains only images.');
  }

  return data.text;
}

/**
 * Extract text from plain text or markdown files.
 */
async function extractFromText(filePath) {
  const text = await fs.readFile(filePath, 'utf-8');

  if (!text || text.trim().length === 0) {
    throw new Error('File appears to be empty.');
  }

  return text;
}

export default { extractText };
