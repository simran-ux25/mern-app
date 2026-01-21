const request = require("supertest");
const app = require("../app");

describe("CARDS MODULE", () => {
  let cookie;
  let userId;
  let accountId;
  let cardId;

  const uniqueEmail = `carduser_${Date.now()}@gmail.com`;

  const user = {
    name: "Card User",
    email: uniqueEmail,
    password: "Strong@123",
    initialBalance: 2000,
  };

  beforeAll(async () => {
    // ❌ DO NOT clean DB here

    // 1️⃣ Register user
    const registerRes = await request(app)
      .post("/auth/register")
      .send(user);

    userId = registerRes.body.user.id;
    accountId = registerRes.body.account.account_id;

    // 2️⃣ Login user
    const loginRes = await request(app)
      .post("/auth/login")
      .send({
        email: user.email,
        password: user.password,
        account_id: accountId,
      });

    cookie = loginRes.headers["set-cookie"];
  });

  // ================= ISSUE CARD =================
  describe("POST /cards", () => {
    it("issues a new card for owned account", async () => {
      const res = await request(app)
        .post("/cards")
        .set("Cookie", cookie)
        .send({
          account_id: accountId,
          card_type: "visa",
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty("card_id");
      expect(res.body.data.status).toBe("active");

      cardId = res.body.data.card_id;
    });

    it("rejects duplicate active card of same type", async () => {
      const res = await request(app)
        .post("/cards")
        .set("Cookie", cookie)
        .send({
          account_id: accountId,
          card_type: "visa",
        });

      expect(res.statusCode).toBe(409);
    });

    it("rejects issuing card for non-owned account", async () => {
      const res = await request(app)
        .post("/cards")
        .set("Cookie", cookie)
        .send({
          account_id: 99999,
          card_type: "mastercard",
        });

      expect(res.statusCode).toBe(403);
    });
  });

  // ================= SET PIN =================
  describe("POST /cards/:cardId/set-pin", () => {
    it("sets PIN for owned active card", async () => {
      const res = await request(app)
        .post(`/cards/${cardId}/set-pin`)
        .set("Cookie", cookie)
        .send({ pin: "1234" });

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toMatch(/PIN set/i);
    });

    it("rejects invalid PIN format", async () => {
      const res = await request(app)
        .post(`/cards/${cardId}/set-pin`)
        .set("Cookie", cookie)
        .send({ pin: "12" });

      expect(res.statusCode).toBe(400);
    });
  });

  // ================= GET CARDS =================
  describe("GET /cards", () => {
    it("returns cards for logged-in user", async () => {
      const res = await request(app)
        .get("/cards")
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  // ================= FREEZE =================
  describe("POST /cards/:cardId/freeze", () => {
    it("freezes an active card", async () => {
      const res = await request(app)
        .post(`/cards/${cardId}/freeze`)
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toMatch(/frozen/i);
    });

    it("rejects freezing already frozen card", async () => {
      const res = await request(app)
        .post(`/cards/${cardId}/freeze`)
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(400);
    });
  });

  // ================= UNFREEZE =================
  describe("POST /cards/:cardId/unfreeze", () => {
    it("unfreezes a frozen card", async () => {
      const res = await request(app)
        .post(`/cards/${cardId}/unfreeze`)
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toMatch(/unfrozen/i);
    });

    it("rejects unfreezing non-frozen card", async () => {
      const res = await request(app)
        .post(`/cards/${cardId}/unfreeze`)
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(400);
    });
  });

  // ================= BLOCK =================
  describe("POST /cards/:cardId/block", () => {
    it("blocks (deactivates) a card", async () => {
      const res = await request(app)
        .post(`/cards/${cardId}/block`)
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toMatch(/deactivated/i);
    });

    it("rejects actions on deactivated card", async () => {
      const res = await request(app)
        .post(`/cards/${cardId}/freeze`)
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(403);
    });
  });
});
