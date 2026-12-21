import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "./db.js";

export const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.WEB_ORIGIN || "http://localhost:3000" }));
app.use(express.json({ limit: "2mb" }));
app.use(rateLimit({ windowMs: 60_000, limit: 120 }));
const secret = process.env.JWT_SECRET || "development-only-change-this-secret";
const demoCatalog = [
  { id:"ss-1", title:"The Last Horizon", type:"MOVIE", genre:"Sci-Fi", year:2025, description:"A crew follows a mysterious signal beyond the edge of known space.", posterUrl:"https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=600", backdropUrl:"https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1600", durationSeconds:7200, isPublished:true },
  { id:"ss-2", title:"Midnight Protocol", type:"SERIES", genre:"Thriller", year:2024, description:"A brilliant analyst uncovers a conspiracy hidden in plain sight.", posterUrl:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=600", backdropUrl:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1600", durationSeconds:3600, isPublished:true },
  { id:"ss-3", title:"Blue Planet", type:"DOCUMENTARY", genre:"Nature", year:2025, description:"An intimate journey through the world's most extraordinary oceans.", posterUrl:"https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=600", backdropUrl:"https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1600", durationSeconds:5400, isPublished:true },
  { id:"ss-4", title:"Neon District", type:"SERIES", genre:"Drama", year:2023, description:"Every city has a secret. This one has a thousand.", posterUrl:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=600", backdropUrl:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1600", durationSeconds:3000, isPublished:true },
  { id:"ss-5", title:"Into the Wild", type:"MOVIE", genre:"Adventure", year:2024, description:"A search for meaning takes one traveler off the map.", posterUrl:"https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=600", backdropUrl:"https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1600", durationSeconds:6600, isPublished:true },
  { id:"ss-6", title:"Parallel", type:"MOVIE", genre:"Sci-Fi", year:2025, description:"Two timelines. One decision. Infinite consequences.", posterUrl:"https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600", backdropUrl:"https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600", durationSeconds:6000, isPublished:true }
];
const progressStore = new Map<string, number>();
const playlistStore = new Map<string, string[]>();
function auth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error:"Authentication required" });
  try { (req as any).user = jwt.verify(token, secret); next(); }
  catch { return res.status(401).json({ error:"Invalid or expired token" }); }
}
function admin(req: express.Request, res: express.Response, next: express.NextFunction) {
  if ((req as any).user?.role !== "ADMIN" && (req as any).user?.role !== "CONTENT_EDITOR") return res.status(403).json({ error:"Insufficient permissions" });
  next();
}
app.get("/health", (_req,res) => res.json({ status:"ok", service:"streamsphere-api" }));
app.get("/api/v1/health/ready", async (_req,res) => {
  try { await prisma.$queryRaw`SELECT 1`; res.json({ status:"ready", database:"connected" }); }
  catch { res.status(503).json({ status:"degraded", database:"unavailable" }); }
});
app.get("/api/v1/catalog", async (req,res) => {
  const q = String(req.query.q || "").toLowerCase();
  const genre = String(req.query.genre || "");
  try {
    const rows = await prisma.content.findMany({ where:{ isPublished:true, ...(q ? { title:{ contains:q, mode:"insensitive" as const } } : {}), ...(genre ? { genre } : {}) }, orderBy:{ createdAt:"desc" } });
    if (rows.length > 0) {
      return res.json({ data: rows, source:"database" });
    }
    const data = demoCatalog.filter(x =>
      (!q || x.title.toLowerCase().includes(q)) &&
      (!genre || x.genre === genre)
    );
    return res.json({ data, source:"demo-fallback" });
  } catch {
    const data = demoCatalog.filter(x => (!q || x.title.toLowerCase().includes(q)) && (!genre || x.genre === genre));
    return res.json({ data, source:"demo-fallback" });
  }
});
app.get("/api/v1/catalog/:id", async (req,res) => {
  try { const item = await prisma.content.findUnique({ where:{ id:req.params.id } }); if(item?.isPublished) return res.json({data:item}); }
  catch {}
  const item = demoCatalog.find(x => x.id === req.params.id);
  return item ? res.json({data:item}) : res.status(404).json({error:"Content not found"});
});
app.post("/api/v1/auth/register", async (req,res) => {
  const parsed = z.object({ email:z.string().email(), password:z.string().min(10) }).safeParse(req.body);
  if(!parsed.success) return res.status(400).json({error:"Valid email and password (10+ characters) required"});
  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.user.create({data:{email:parsed.data.email.toLowerCase(),passwordHash}});
    const token = jwt.sign({sub:user.id,role:user.role,email:user.email},secret,{expiresIn:"30m"});
    return res.status(201).json({token,user:{id:user.id,email:user.email,role:user.role}});
  } catch { return res.status(409).json({error:"Account may already exist or database is unavailable"}); }
});
app.post("/api/v1/auth/login", async (req,res) => {
  const parsed = z.object({ email:z.string().email(), password:z.string().min(1) }).safeParse(req.body);
  if(!parsed.success) return res.status(400).json({error:"Valid email and password required"});
  try {
    const user = await prisma.user.findUnique({where:{email:parsed.data.email.toLowerCase()}});
    if(!user || !(await bcrypt.compare(parsed.data.password,user.passwordHash))) return res.status(401).json({error:"Invalid credentials"});
    const token = jwt.sign({sub:user.id,role:user.role,email:user.email},secret,{expiresIn:"30m"});
    return res.json({token,user:{id:user.id,email:user.email,role:user.role}});
  } catch { return res.status(503).json({error:"Authentication service unavailable"}); }
});
app.get("/api/v1/me", auth, (req,res) => res.json({user:(req as any).user}));
app.post("/api/v1/playback/:contentId", auth, async (req,res) => {
  const user = (req as any).user;
  try {
    const active = await prisma.subscription.findFirst({where:{userId:user.sub,status:"ACTIVE",expiresAt:{gt:new Date()}}});
    if(!active) return res.status(403).json({error:"An active subscription is required"});
    const content = await prisma.content.findUnique({where:{id:String(req.params.contentId)}});
    if(!content?.isPublished) return res.status(404).json({error:"Published content not found"});
    const tokenId = randomUUID(), expiresAt = new Date(Date.now()+5*60_000);
    await prisma.playbackSession.create({data:{userId:user.sub,contentId:content.id,tokenId,expiresAt}});
    const playbackToken = jwt.sign({sub:user.sub,contentId:content.id,jti:tokenId},secret,{expiresIn:"5m"});
    return res.json({playbackToken,expiresAt,mode:"signed-demo-token"});
  } catch { return res.status(503).json({error:"Playback authorization unavailable; database required"}); }
});
app.put("/api/v1/progress/:contentId", auth, async (req,res) => {
  const parsed = z.object({positionSeconds:z.number().int().min(0).max(86400)}).safeParse(req.body);
  if(!parsed.success) return res.status(400).json({error:"positionSeconds must be a non-negative integer"});
  const userId = (req as any).user.sub, key = `${userId}:${String(req.params.contentId)}`;
  progressStore.set(key,parsed.data.positionSeconds);
  try {
    await prisma.watchProgress.upsert({where:{userId_contentId:{userId,contentId:String(req.params.contentId)}},create:{userId,contentId:String(req.params.contentId),positionSeconds:parsed.data.positionSeconds},update:{positionSeconds:parsed.data.positionSeconds}});
  } catch {}
  res.json({data:{contentId:String(req.params.contentId),positionSeconds:parsed.data.positionSeconds}});
});
app.get("/api/v1/progress", auth, (req,res) => {
  const prefix = `${(req as any).user.sub}:`;
  res.json({data:[...progressStore.entries()].filter(([k])=>k.startsWith(prefix)).map(([k,v])=>({contentId:k.slice(prefix.length),positionSeconds:v}))});
});
app.get("/api/v1/playlists", auth, (req,res) => res.json({data:[...playlistStore.entries()].filter(([k])=>k.startsWith(`${(req as any).user.sub}:`)).map(([k,v])=>({name:k.split(":").slice(1).join(":"),contentIds:v}))}));
app.post("/api/v1/playlists", auth, (req,res) => {
  const parsed = z.object({name:z.string().min(1).max(60),contentId:z.string().min(1)}).safeParse(req.body);
  if(!parsed.success) return res.status(400).json({error:"Playlist name and contentId are required"});
  const key = `${(req as any).user.sub}:${parsed.data.name}`, ids = playlistStore.get(key) || [];
  if(!ids.includes(parsed.data.contentId)) ids.push(parsed.data.contentId);
  playlistStore.set(key,ids); res.status(201).json({data:{name:parsed.data.name,contentIds:ids}});
});
app.post("/api/v1/admin/content", auth, admin, async (req,res) => {
  const parsed = z.object({title:z.string().min(1),description:z.string().optional(),genre:z.string().min(1),year:z.number().int().min(1900).max(2100),posterUrl:z.string().url().optional()}).safeParse(req.body);
  if(!parsed.success) return res.status(400).json({error:"Invalid content metadata"});
  try { const data = await prisma.content.create({data:{...parsed.data,isPublished:false}}); return res.status(201).json({data}); }
  catch { return res.status(503).json({error:"Content database unavailable"}); }
});
app.get("/api/v1/analytics/summary", async (_req,res) => {
  try {
    const [content,users,assets] = await Promise.all([prisma.content.count(),prisma.user.count(),prisma.mediaAsset.count()]);
    return res.json({data:{content,users,assets}});
  } catch { return res.json({data:{content:demoCatalog.length,users:0,assets:0},source:"demo-fallback"}); }
});
app.use((err:any,_req:express.Request,res:express.Response,_next:express.NextFunction) => {
  res.status(500).json({error:"Unexpected server error",requestId:randomUUID()});
});
