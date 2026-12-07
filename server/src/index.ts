import dotenv from 'dotenv';
dotenv.config();

import { app } from './app.js';
import { connectDatabase } from './config/db.js';
import { seedDatabase } from './seed.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDatabase();
    await seedDatabase(false);

    app.listen(PORT, () => {
      console.log(`==================================================================`);
      console.log(`  AURELIA ATELIER — LUXURY COMMERCE & SECURITY API`);
      console.log(`  Listening on: http://localhost:${PORT}/api/v1`);
      console.log(`  OpenAPI 3.1:  http://localhost:${PORT}/api/v1/openapi.json`);
      console.log(`  Health Check: http://localhost:${PORT}/api/v1/health`);
      console.log(`==================================================================`);
    });
  } catch (err) {
    console.error('[AURELIA FATAL] Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
