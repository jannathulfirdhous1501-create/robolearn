import fs from 'node:fs';
import { env, uploadRoot } from './config/env.js';
import { connectDb, disconnectDb } from './config/db.js';
import { createApp } from './app.js';
import { Practical } from './models/Practical.js';
import { seedAll } from './scripts/seed.js';

async function main() {
  fs.mkdirSync(uploadRoot, { recursive: true });
  await connectDb(env.MONGODB_URI);
  console.log('MongoDB connected');

  // Auto-seed if database is empty or missing official published robotics projects
  try {
    const publishedCount = await Practical.countDocuments({ slug: { $exists: true, $ne: '' } });
    if (publishedCount < 8) {
      console.log(`Found ${publishedCount} official projects in database. Auto-seeding full project catalog & admin...`);
      await seedAll();
      console.log('Auto-seed completed successfully!');
    }
  } catch (seedErr) {
    console.warn('Auto-seed check/execution encountered an error:', seedErr);
  }

  const server = createApp().listen(env.PORT, () =>
    console.log(`RoboLearn API listening on http://localhost:${env.PORT}`),
  );

  const shutdown = async () => {
    server.close();
    await disconnectDb();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
