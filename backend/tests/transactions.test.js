const request = require("supertest");
const app = require("../app");
const db = require("../db");
const bcrypt = require("bcrypt");

describe("TRANSACTIONS MODULE", () => {
  let cookie;
  let fromAccountId;
  let toAccountId;
  let userId;
  let card;

  const user = {
    name: "Txn User",
    email: `txnuser_${Date.now()}@gmail.com`,
    password: "Strong@123",
    initialBalance: 5000,
  };

  const receiverEmail = `receiver_${Date.now()}@gmail.com`;

  const cardData = {
    card_number: "4111111111111111",
    cvv: "123",
    pin: "4321",
  };

  beforeAll(async () => {
    // ❌ DO NOT truncate / disable FK

    // register sender
    const registerRes = await request(app)
      .post("/auth/register")
      .send(user);

    userId = registerRes.body.user.id;
    fromAccountId = registerRes.body.account.account_id;

    // register receiver
    const receiver = await request(app)
      .post("/auth/register")
      .send({
        name: "Receiver",
        email: receiverEmail,
        password: "Strong@123",
        initialBalance: 1000,
      });

    toAccountId = receiver.body.account.account_id;

    // login sender
    const loginRes = await request(app)
      .post("/auth/login")
      .send({
        email: user.email,
        password: user.password,
        account_id: fromAccountId,
      });

    cookie = loginRes.headers["set-cookie"];

    // insert ACTIVE card (schema-complete)
    const pinHash = await bcrypt.hash(cardData.pin, 10);
    const expiryDate = "2030-12-31";

    const [cardResult] = await db.query(
      `INSERT INTO cards
       (user_id, account_id, card_number, card_type, expiry_date, cvv, pin_hash, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
      [
        userId,
        fromAccountId,
        cardData.card_number,
        "visa",
        expiryDate,
        cardData.cvv,
        pinHash,
      ]
    );

    card = {
      id: cardResult.insertId,
      ...cardData,
    };
  });

  // ================= TRANSFER =================
  describe("POST /transactions/transfer", () => {
    it("transfers funds successfully", async () => {
      const res = await request(app)
        .post("/transactions/transfer")
        .set("Cookie", cookie)
        .send({
          to_account_id: toAccountId,
          amount: 1000,
          card_number: card.card_number,
          cvv: card.cvv,
          pin: cardData.pin,
          note: "Rent payment",
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe("Transfer successful");
      expect(res.body.data.amount).toBe(1000);
    });

    it("rejects transfer with wrong PIN", async () => {
      const res = await request(app)
        .post("/transactions/transfer")
        .set("Cookie", cookie)
        .send({
          to_account_id: toAccountId,
          amount: 100,
          card_number: card.card_number,
          cvv: card.cvv,
          pin: "0000",
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/PIN/i);
    });

    it("rejects transfer with insufficient balance", async () => {
      const res = await request(app)
        .post("/transactions/transfer")
        .set("Cookie", cookie)
        .send({
          to_account_id: toAccountId,
          amount: 1000000,
          card_number: card.card_number,
          cvv: card.cvv,
          pin: cardData.pin,
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/Insufficient/i);
    });
  });

  // ================= HISTORY =================
  describe("GET /transactions/history/:id", () => {
    it("returns transaction history for JWT account", async () => {
      const res = await request(app)
        .get("/transactions/history/ignored")
        .query({ type: "account" })
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("rejects invalid history request", async () => {
      const res = await request(app)
        .get("/transactions/history/ignored")
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(400);
    });
  });

  // ================= SCHEDULE =================
  describe("POST /transactions/schedule", () => {
    it("schedules a future transfer", async () => {
      const res = await request(app)
        .post("/transactions/schedule")
        .set("Cookie", cookie)
        .send({
          to_account: toAccountId,
          amount: 500,
          schedule_date: "2030-01-01T10:00:00Z",
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty("scheduled_transfer_id");
    });
  });

  // ================= GET SCHEDULED =================
  describe("GET /transactions/scheduled", () => {
    it("returns upcoming scheduled transfers", async () => {
      const res = await request(app)
        .get("/transactions/scheduled")
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.transfers)).toBe(true);
    });
  });
});
