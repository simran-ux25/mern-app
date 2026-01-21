const request = require("supertest");
const app = require("../app");

describe("AUTH MODULE", () => {
  const uniqueEmail = `simtest_${Date.now()}@gmail.com`;

  const testUser = {
    name: "Sim Test",
    email: uniqueEmail,
    password: "Strong@123",
    initialBalance: 1000,
  };

  let accountId;

  beforeAll(async () => {
    // ✅ DO NOT reset DB here
  });

  // ================= REGISTER =================
  describe("POST /register", () => {
    it("registers a new user and creates an account", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send(testUser);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user).toHaveProperty("id");
      expect(res.body.account).toHaveProperty("account_id");
      expect(res.body.account.balance).toBe(1000);

      accountId = res.body.account.account_id;
    });

    it("rejects duplicate email registration", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send(testUser); // same email → duplicate

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it("rejects invalid password", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send({
          ...testUser,
          email: `new_${Date.now()}@gmail.com`,
          password: "weak",
        });

      expect(res.statusCode).toBe(400);
    });

    it("rejects negative initial balance", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send({
          ...testUser,
          email: `neg_${Date.now()}@gmail.com`,
          initialBalance: -10,
        });

      expect(res.statusCode).toBe(400);
    });
  });

  // ================= LOGIN =================
  describe("POST /login", () => {
    it("logs in user with correct credentials and owned account", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({
          email: testUser.email,
          password: testUser.password,
          account_id: accountId,
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe("Login successful");
      expect(res.body.account_id).toBe(accountId);
      expect(res.headers["set-cookie"]).toBeDefined();
    });

    it("rejects login with wrong password", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({
          email: testUser.email,
          password: "Wrong@123",
          account_id: accountId,
        });

      expect(res.statusCode).toBe(401);
    });

    it("rejects login with non-owned account", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({
          email: testUser.email,
          password: testUser.password,
          account_id: 99999,
        });

      expect(res.statusCode).toBe(403);
    });

    it("rejects login when fields are missing", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({
          email: testUser.email,
        });

      expect(res.statusCode).toBe(400);
    });
  });
});
