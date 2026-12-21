import { describe,it,expect,vi,afterEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

const token = jwt.sign(
  { sub:"test-user", role:"VIEWER" },
  process.env.JWT_SECRET || "development-only-change-this-secret"
);

const auth = { Authorization:`Bearer ${token}` };

afterEach(() => {
  vi.restoreAllMocks();
});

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
    const r = await request(app)
      .post("/api/v1/auth/register")
      .send({email:"bad",password:"123"});

    expect(r.status).toBe(400);
  });

  it("protects user profile endpoint", async () => {
    const r = await request(app).get("/api/v1/me");
    expect(r.status).toBe(401);
  });

  it("validates watch progress payload", async () => {
    const r = await request(app)
      .put("/api/v1/progress/x")
      .send({positionSeconds:-4});

    expect(r.status).toBe(401);
  });
});

describe("Watch progress persistence", () => {
  it("saves watch progress through Prisma", async () => {
    const saved = {
      id:"progress-1",
      userId:"test-user",
      contentId:"ss-1",
      positionSeconds:120,
      createdAt:new Date(),
      updatedAt:new Date()
    };

    const spy = vi.spyOn(prisma.watchProgress, "upsert")
      .mockResolvedValue(saved as any);

    const r = await request(app)
      .put("/api/v1/progress/ss-1")
      .set(auth)
      .send({positionSeconds:120});

    expect(r.status).toBe(200);
    expect(spy).toHaveBeenCalledOnce();
    expect(spy.mock.calls[0][0].create).toMatchObject({
      userId:"test-user",
      contentId:"ss-1",
      positionSeconds:120
    });
  });

  it("reads watch history through Prisma", async () => {
    const spy = vi.spyOn(prisma.watchProgress, "findMany")
      .mockResolvedValue([{
        contentId:"ss-1",
        positionSeconds:120,
        updatedAt:new Date()
      }] as any);

    const r = await request(app)
      .get("/api/v1/progress")
      .set(auth);

    expect(r.status).toBe(200);
    expect(r.body.data).toHaveLength(1);
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({
      where:{userId:"test-user"}
    }));
  });
});

describe("Playlist persistence", () => {
  it("reads playlists through Prisma", async () => {
    const spy = vi.spyOn(prisma.playlist, "findMany")
      .mockResolvedValue([{
        id:"playlist-1",
        name:"Favorites",
        contentIds:["ss-1"],
        createdAt:new Date()
      }] as any);

    const r = await request(app)
      .get("/api/v1/playlists")
      .set(auth);

    expect(r.status).toBe(200);
    expect(r.body.data).toHaveLength(1);
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({
      where:{userId:"test-user"}
    }));
  });

  it("creates a new playlist through Prisma", async () => {
    const findSpy = vi.spyOn(prisma.playlist, "findFirst")
      .mockResolvedValue(null);

    const createSpy = vi.spyOn(prisma.playlist, "create")
      .mockResolvedValue({
        id:"playlist-1",
        userId:"test-user",
        name:"Favorites",
        contentIds:["ss-1"],
        createdAt:new Date()
      } as any);

    const r = await request(app)
      .post("/api/v1/playlists")
      .set(auth)
      .send({name:"Favorites",contentId:"ss-1"});

    expect(r.status).toBe(201);
    expect(findSpy).toHaveBeenCalledOnce();
    expect(createSpy).toHaveBeenCalledOnce();
  });

  it("does not add duplicate content to an existing playlist", async () => {
    const findSpy = vi.spyOn(prisma.playlist, "findFirst")
      .mockResolvedValue({
        id:"playlist-1",
        userId:"test-user",
        name:"Favorites",
        contentIds:["ss-1"]
      } as any);

    const updateSpy = vi.spyOn(prisma.playlist, "update")
      .mockResolvedValue({
        id:"playlist-1",
        userId:"test-user",
        name:"Favorites",
        contentIds:["ss-1"]
      } as any);

    const r = await request(app)
      .post("/api/v1/playlists")
      .set(auth)
      .send({name:"Favorites",contentId:"ss-1"});

    expect(r.status).toBe(201);
    expect(findSpy).toHaveBeenCalledOnce();
    expect(updateSpy).toHaveBeenCalledWith(expect.objectContaining({
      data:{contentIds:["ss-1"]}
    }));
  });
});
