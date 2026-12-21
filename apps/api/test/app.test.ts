import { describe,it,expect } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";

describe("StreamSphere API", () => {
  it("serves health status", async () => {
    const r = await request(app).get("/health");
    expect(r.status).toBe(200);
    expect(r.body.status).toBe("ok");
  });
  it("returns catalog data", async () => {
    const r = await request(app).get("/api/v1/catalog");
    expect(r.status).toBe(200);
    expect(r.body.data.length).toBeGreaterThan(0);
  });
  it("rejects invalid registration input", async () => {
    const r = await request(app).post("/api/v1/auth/register").send({email:"bad",password:"123"});
    expect(r.status).toBe(400);
  });
  it("protects user profile endpoint", async () => {
    const r = await request(app).get("/api/v1/me");
    expect(r.status).toBe(401);
  });
  it("validates watch progress payload", async () => {
    const r = await request(app).put("/api/v1/progress/x").send({positionSeconds:-4});
    expect(r.status).toBe(401);
  });
});
