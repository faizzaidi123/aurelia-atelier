import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer: MongoMemoryServer | null = null;
let isConnected = false;

export async function connectDatabase(): Promise<string> {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection.host;
  }

  const useMemory = process.env.USE_MEMORY_DB === 'true';
  const configuredUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aurelia_atelier';

  if (!useMemory) {
    try {
      await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: 2500,
      });
      isConnected = true;
      console.log(`[AURELIA DB] Connected to MongoDB at ${configuredUri}`);
      return configuredUri;
    } catch (err) {
      console.warn(
        `[AURELIA DB] Primary MongoDB at ${configuredUri} unreachable (${(err as Error).message}). Falling back to in-memory MongoDB server...`
      );
    }
  }

  if (!memoryServer) {
    memoryServer = await MongoMemoryServer.create();
  }
  const memoryUri = memoryServer.getUri('aurelia_atelier');
  await mongoose.connect(memoryUri);
  isConnected = true;
  console.log(`[AURELIA DB] Connected to in-memory MongoDB server (${memoryUri})`);
  return memoryUri;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  isConnected = false;
}
