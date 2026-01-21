const request = require("supertest");
const app = require("../app");

describe("ACCOUNTS MODULE", () => {
  let cookie;
  let userId;
  let accountId;

  const uniqueEmail = `accountuser_${Date.now()}@gmail.com`;

  const user = {
    name: "Account User",
    email: uniqueEmail,
    password: "Strong@123",
    initialBalance: 500,
  };

  beforeAll(async () => {
    // ✅ DO NOT clean DB here

    // register user
    const registerRes = await request(app)
      .post("/auth/register")
      .send(user);

    userId = registerRes.body.user.id;
    accountId = registerRes.body.account.account_id;

    // login user
    const loginRes = await request(app)
      .post("/auth/login")
      .send({
        email: user.email,
        password: user.password,
        account_id: accountId,
      });

    cookie = loginRes.headers["set-cookie"];
  });

  // ================= CREATE ACCOUNT =================
  describe("POST /accounts", () => {
    it("creates a new account for authenticated user", async () => {
      const res = await request(app)
        .post("/accounts")
        .set("Cookie", cookie)
        .send({ balance: 1000 });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty("account_id");
      expect(res.body.user_id).toBe(userId);
      expect(res.body.balance).toBe(1000);
    });

    it("rejects unauthenticated request", async () => {
      const res = await request(app)
        .post("/accounts")
        .send({ balance: 1000 });

      expect(res.statusCode).toBe(401);
    });

    it("rejects request with missing balance", async () => {
      const res = await request(app)
        .post("/accounts")
        .set("Cookie", cookie)
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe("Balance is required");
    });
  });

  // ================= GET MY ACCOUNTS =================
  describe("GET /accounts/me", () => {
    it("returns all accounts of logged-in user", async () => {
      const res = await request(app)
        .get("/accounts/me")
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.accounts)).toBe(true);
      expect(res.body.accounts.length).toBeGreaterThanOrEqual(1);
    });

    it("rejects unauthenticated request", async () => {
      const res = await request(app).get("/accounts/me");

      expect(res.statusCode).toBe(401);
    });
  });

  // ================= GET ACCOUNT BY ID =================
  describe("GET /accounts/:id", () => {
    it("allows owner to fetch account", async () => {
      const res = await request(app)
        .get(`/accounts/${accountId}`)
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(200);
      expect(res.body.account_id).toBe(accountId);
      expect(res.body.user_id).toBe(userId);
    });

    it("rejects access to non-owned account", async () => {
      const otherEmail = `otheruser_${Date.now()}@gmail.com`;

      const other = await request(app)
        .post("/auth/register")
        .send({
          name: "Other User",
          email: otherEmail,
          password: "Strong@123",
          initialBalance: 200,
        });

      const otherAccountId = other.body.account.account_id;

      const res = await request(app)
        .get(`/accounts/${otherAccountId}`)
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(403);
      expect(res.body.error).toBe("Unauthorized access");
    });

    it("returns 404 for non-existent account", async () => {
      const res = await request(app)
        .get("/accounts/999999")
        .set("Cookie", cookie);

      expect(res.statusCode).toBe(404);
      expect(res.body.message).toBe("Account not found");
    });
  });
});
