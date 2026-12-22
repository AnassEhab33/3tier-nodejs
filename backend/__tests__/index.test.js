const express = require("express");
const request = require("supertest");
const routes = require("../routes");

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use("/api", routes);
  return app;
}

describe("GET /api", () => {
  test("returns main page response", async () => {
    const app = createTestApp();
    const res = await request(app).get("/api");

    expect(res.status).toBe(200);
    expect(res.text).toBe("main page!");
  });
});
