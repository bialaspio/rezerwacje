import bcrypt from 'bcrypt';

// Testowe hasła dla każdego użytkownika
const users = [
  { email: 'admin@logo.pl', password: 'admin123' },
  { email: 'tomasz@logo.pl', password: 'tomasz123' },
  { email: 'rodzic@logo.pl', password: 'rodzic123' }
];

console.log('Generowanie bcrypt hashy...\n');

for (const user of users) {
  const hash = bcrypt.hashSync(user.password, 10);
  console.log(`Email: ${user.email}`);
  console.log(`Password: ${user.password}`);
  console.log(`Hash: ${hash}`);
  console.log(`\nSQL:\nUPDATE users SET password_hash = '${hash}' WHERE email = '${user.email}';\n`);
  console.log('---\n');
}
