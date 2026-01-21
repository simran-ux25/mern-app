const db = require("../db");

beforeAll(async () => {
  await db.query("SET FOREIGN_KEY_CHECKS = 0");

  await db.query("TRUNCATE TABLE transactions");
  await db.query("TRUNCATE TABLE scheduled_transfers");
  await db.query("TRUNCATE TABLE cards");
  await db.query("TRUNCATE TABLE accounts");
  await db.query("TRUNCATE TABLE users");

  await db.query("SET FOREIGN_KEY_CHECKS = 1");
});

afterAll(async () => {
  await db.end();
});
