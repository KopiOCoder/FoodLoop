// Usage: npm run create-user -- "Aina" aina@test.com pass1234 student
require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('../config/db');
const roles = require('../config/roles');

(async () => {
  const [name, email, password, role] = process.argv.slice(2);
  if (!password || !roles.includes(role))
    return console.log('Usage: name email password role(' + roles.join('|') + ')');

  const { error } = await db.from('users').insert({
    name,
    email: email.toLowerCase(),
    password_hash: await bcrypt.hash(password, 10),
    role,
    account_status: 'active'
  });
  console.log(error ? error.message : 'User created');
})();
