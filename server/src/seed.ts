import { connectDB } from './config/db.js';
import { seedDatabase } from './utils/seedData.js';

async function run() {
  await connectDB();
  await seedDatabase();
  console.log('✨ Seeding complete. Exiting.');
  process.exit(0);
}

run().catch((err) => {
  console.error('Seeding error:', err);
  process.exit(1);
});
