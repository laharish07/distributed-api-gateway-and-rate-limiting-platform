
import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../src/app.js";

describe("Health endpoint", () => {
  it("should return 200 when gateway is healthy", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("healthy");
    expect(response.body.service).toBe("api-gateway");
  });
});

describe("Unknown routes", () => {
  it("should return 404 for an unknown route", async () => {
    const response = await request(app).get("/unknown");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});
