// const mysql = require('mysql2/promise');
// const { faker } = require('@faker-js/faker');

// const NUM_USERS = 10;
// const NUM_CATEGORIES = 5;
// const NUM_TRANSACTIONS = 20;
// const NUM_CARDS_PER_USER = 1;

// async function seedDatabase() {
//   const db = await mysql.createConnection({
//     host: 'localhost',
//     user: 'root',
//     // password: 'simran@251206', a
//     database: 'data_bank'
//   });

//   console.log('🧹 Cleaning old data...');
//   await db.execute('SET FOREIGN_KEY_CHECKS = 0');
//   await db.execute('TRUNCATE TABLE transactions');
//   await db.execute('TRUNCATE TABLE cards');
//   await db.execute('TRUNCATE TABLE accounts');
//   await db.execute('TRUNCATE TABLE users');
//   await db.execute('TRUNCATE TABLE categories');
//   await db.execute('SET FOREIGN_KEY_CHECKS = 1');

//   console.log('🗂 Seeding categories...');
//   const categoryIds = [];
//   for (let i = 0; i < NUM_CATEGORIES; i++) {
//     const categoryName = faker.commerce.department();
//     const [catResult] = await db.execute(
//       'INSERT INTO categories (name) VALUES (?)',
//       [categoryName]
//     );
//     categoryIds.push(catResult.insertId);
//   }

//   console.log('👥 Seeding users, accounts, and cards...');
//   const accountIds = [];
//   for (let i = 0; i < NUM_USERS; i++) {
//     // User
//     const name = faker.person.fullName();
//     const email = faker.internet.email();
//     const password = faker.internet.password(12);

//     const [userResult] = await db.execute(
//       'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
//       [name, email, password]
//     );
//     const userId = userResult.insertId;

//     // Account
//     const balance = parseFloat(faker.finance.amount({ min: 1000, max: 10000, dec: 2 }));
//     const [accResult] = await db.execute(
//       'INSERT INTO accounts (user_id, balance) VALUES (?, ?)',
//       [userId, balance]
//     );
//     const accId = accResult.insertId;
//     accountIds.push(accId);

//     // Cards
//     for (let j = 0; j < NUM_CARDS_PER_USER; j++) {
//       const cardNumber = faker.finance.creditCardNumber('################');
//       const cardType = faker.helpers.arrayElement(['visa', 'mastercard']);
//       const expiry = faker.date.future({ years: 3 });
//       const cvv = faker.finance.pin({ length: 3 });

//       await db.execute(
//         'INSERT INTO cards (user_id, acc_id, card_number, card_type, expiry_date, cvv) VALUES (?, ?, ?, ?, ?, ?)',
//         [userId, accId, cardNumber, cardType, expiry, cvv]
//       );
//     }

//     console.log(`✅ User ${name} with account ${accId} and balance ₹${balance}`);
//   }

//   console.log('💸 Seeding transactions...');
//   for (let i = 0; i < NUM_TRANSACTIONS; i++) {
//     let fromIndex = faker.number.int({ min: 0, max: accountIds.length - 1 });
//     let toIndex = faker.number.int({ min: 0, max: accountIds.length - 1 });
//     while (fromIndex === toIndex) {
//       toIndex = faker.number.int({ min: 0, max: accountIds.length - 1 });
//     }

//     const fromAccount = accountIds[fromIndex];
//     const toAccount = accountIds[toIndex];
//     const amount = parseFloat(faker.finance.amount({ min: 10, max: 500, dec: 2 }));
//     const categoryId = faker.helpers.arrayElement(categoryIds);
//     const type = faker.helpers.arrayElement(['deposit', 'withdrawal', 'transfer']);
//     const status = 'success';

//     await db.execute(
//       'INSERT INTO transactions (from_account, to_account, amount, type, status, category_id) VALUES (?, ?, ?, ?, ?, ?)',
//       [fromAccount, toAccount, amount, type, status, categoryId]
//     );

//     console.log(`💸 ₹${amount} from ${fromAccount} → ${toAccount} [${type}]`);
//   }

//   await db.end();
//   console.log('\n✅ Done seeding database with fresh fake data!');
// }

// seedDatabase().catch(err => console.error('❌ Error:', err.message));
