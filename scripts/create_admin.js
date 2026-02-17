const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vaccination-db';

async function main() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB');

  const email = 'nniteshgupta8@gmail.com';
  const password = '12345678';

  const hashed = await bcrypt.hash(password, 10);

  const update = {
    name: 'Nitesh Gupta',
    email,
    password: hashed,
    role: 'admin',
  };

  const opts = { upsert: true, new: true, setDefaultsOnInsert: true };

  const result = await User.findOneAndUpdate({ email }, update, opts);

  console.log('Admin user created/updated:', result.email);
  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
