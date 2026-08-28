import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root (one level above backend/)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const requiredVars = [
  'MONGODB_URI',
  'JWT_SECRET',
  'CHROMA_API_KEY',
  'CHROMA_TENANT',
  'CHROMA_DATABASE',
];
const providerVars = {
  gemini: ['GEMINI_API_KEY'],
  openai: ['OPENAI_API_KEY'],
};

/**
 * Validate that all required environment variables are present.
 * Fails fast with a clear error message if anything is missing.
 */
function validateEnv() {
  const missing = requiredVars.filter((v) => !process.env[v]);

  const provider = process.env.LLM_PROVIDER || 'gemini';
  const providerRequired = providerVars[provider] || [];
  const missingProvider = providerRequired.filter((v) => !process.env[v]);

  const allMissing = [...missing, ...missingProvider];

  if (allMissing.length > 0) {
    console.error(
      `\n❌ Missing required environment variables:\n${allMissing.map((v) => `   - ${v}`).join('\n')}\n`
    );
    console.error(
      '   Copy .env.example to .env and fill in the values.\n'
    );
    process.exit(1);
  }
}

validateEnv();

const env = {
  PORT: parseInt(process.env.PORT, 10) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  LLM_PROVIDER: process.env.LLM_PROVIDER || 'gemini',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  CHROMA_HOST: process.env.CHROMA_HOST || 'api.trychroma.com',
  CHROMA_API_KEY: process.env.CHROMA_API_KEY,
  CHROMA_TENANT: process.env.CHROMA_TENANT,
  CHROMA_DATABASE: process.env.CHROMA_DATABASE,
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
};

export default env;
