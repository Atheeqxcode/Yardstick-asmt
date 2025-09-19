const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env.local') });

async function runSeed() {
  const mongoose = require('mongoose');
  const bcrypt = require('bcryptjs');
  const Tenant = require('./models/TenantModel').default;
  const User = require('./models/UserModel').default;
  const Note = require('./models/NoteModel').default;
  const dbConnect = require('./lib/dbConnect').default;

  await dbConnect();

  console.log('Wiping existing data...');
  await Tenant.deleteMany({});
  await User.deleteMany({});
  await Note.deleteMany({});

  console.log('Creating tenants...');
  const tenants = await Tenant.create([
    { name: 'Acme Inc.', slug: 'acme', plan: 'FREE' },
    { name: 'Globex Corporation', slug: 'globex', plan: 'PRO' },
  ]);

  console.log('Creating users...');
  const hashedPassword = await bcrypt.hash('password', 10);

  for (const tenant of tenants) {
    await User.create([
      {
        email: `admin@${tenant.slug}.test`,
        password: hashedPassword,
        role: 'ADMIN',
        tenant: tenant._id,
      },
      {
        email: `user@${tenant.slug}.test`,
        password: hashedPassword,
        role: 'MEMBER',
        tenant: tenant._id,
      },
    ]);
  }

  console.log('Database seeded successfully!');
  mongoose.connection.close();
}


(async () => {
  try {
    await runSeed();
  } catch (error) {
    const mongoose = require('mongoose');
    console.error('Error seeding database:', error);
    if (mongoose.connection.readyState === 1) {
      mongoose.connection.close();
    }
    process.exit(1);
  }
})();