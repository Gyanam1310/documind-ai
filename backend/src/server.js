import app from './app.js';
import env from './config/env.js';
import connectDB from './config/db.js';

async function start() {
  // Connect to MongoDB
  await connectDB();

  // Start Express server
  app.listen(env.PORT, () => {
    console.log(`\n🚀 DocuMind AI API running on http://localhost:${env.PORT}`);
    console.log(`   Environment: ${env.NODE_ENV}`);
    console.log(`   LLM Provider: ${env.LLM_PROVIDER}`);
    console.log(`   ChromaDB: Chroma Cloud (${env.CHROMA_HOST} - Database: ${env.CHROMA_DATABASE})\n`);
  });
}

start().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
