/**
 * Recursive character text splitter.
 * Splits text into overlapping chunks of configurable size.
 *
 * @param {string} text - The text to split
 * @param {object} options
 * @param {number} options.chunkSize - Target chunk size in characters (~500 tokens ≈ 2000 chars)
 * @param {number} options.chunkOverlap - Overlap between consecutive chunks
 * @param {string[]} options.separators - Characters to split on, in priority order
 * @returns {{ text: string, position: number }[]} - Array of chunks with position metadata
 */
function chunkText(text, options = {}) {
  const {
    chunkSize = 1500,
    chunkOverlap = 200,
    separators = ['\n\n', '\n', '. ', ' ', ''],
  } = options;

  if (!text || text.trim().length === 0) {
    return [];
  }

  const chunks = recursiveSplit(text, separators, chunkSize, chunkOverlap);

  return chunks.map((chunk, index) => ({
    text: chunk.trim(),
    position: index,
  }));
}

/**
 * Recursively split text using separator hierarchy.
 */
function recursiveSplit(text, separators, chunkSize, chunkOverlap) {
  if (text.length <= chunkSize) {
    return [text];
  }

  // Find the best separator for this text
  let bestSeparator = '';
  for (const sep of separators) {
    if (sep === '') {
      bestSeparator = sep;
      break;
    }
    if (text.includes(sep)) {
      bestSeparator = sep;
      break;
    }
  }

  // Split text by the chosen separator
  const parts = bestSeparator ? text.split(bestSeparator) : [...text];

  const chunks = [];
  let currentChunk = '';

  for (const part of parts) {
    const combined = currentChunk
      ? currentChunk + bestSeparator + part
      : part;

    if (combined.length > chunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk);

      // Create overlap: keep the end of the current chunk
      const overlapText = currentChunk.slice(-chunkOverlap);
      currentChunk = overlapText + bestSeparator + part;
    } else {
      currentChunk = combined;
    }
  }

  if (currentChunk.trim().length > 0) {
    chunks.push(currentChunk);
  }

  // If any chunk is still too large, recursively split with finer separators
  const result = [];
  const remainingSeparators = separators.slice(separators.indexOf(bestSeparator) + 1);

  for (const chunk of chunks) {
    if (chunk.length > chunkSize && remainingSeparators.length > 0) {
      result.push(...recursiveSplit(chunk, remainingSeparators, chunkSize, chunkOverlap));
    } else {
      result.push(chunk);
    }
  }

  return result;
}

export default { chunkText };
