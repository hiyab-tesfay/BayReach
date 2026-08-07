import { Router } from "express";
import { db, notificationsTable, reviewsTable, programsTable, bookmarksTable, adminConfigTable, submissionsTable } from "@workspace/db";
import { eq, sql, desc } from "drizzle-orm";
import type { Request, Response, NextFunction } from "express";
import { z } from "zod/v4";

const router = Router();

async function getAdminPassword(): Promise<string | undefined> {
  try {
    const [row] = await db
      .select({ value: adminConfigTable.value })
      .from(adminConfigTable)
      .where(eq(adminConfigTable.key, "admin_password"))
      .limit(1);
    return row?.value ?? process.env["ADMIN_PASSWORD"];
  } catch {
    return process.env["ADMIN_PASSWORD"];
  }
}

const adminAuth = async (req: Request, res: Response, next: NextFunction) => {
  const password = await getAdminPassword();
  if (!password) {
    return res.status(503).json({ error: "Admin access not configured" });
  }
  const provided =
    (req.headers["x-admin-password"] as string | undefined) ||
    (req.query["adminPassword"] as string | undefined);
  if (!provided || provided !== password) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

router.use("/admin", adminAuth);

const ProgramBody = z.object({
  title: z.string().min(1).max(200),
  organization: z.string().min(1).max(200),
  category: z.string().min(1).max(100),
  type: z.string().min(1).max(100),
  city: z.string().min(1).max(100),
  district: z.string().max(100).optional().nullable(),
  isFree: z.boolean().default(false),
  cost: z.string().max(100).optional().nullable(),
  gradeMin: z.number().int().min(9).max(12).default(9),
  gradeMax: z.number().int().min(9).max(12).default(12),
  description: z.string().min(1).max(5000),
  applicationUrl: z.string().url(),
  deadline: z.string().optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  careerPathway: z.string().max(200).optional().nullable(),
  tags: z.array(z.string()).default([]),
  isFeatured: z.boolean().default(false),
  imageUrl: z.string().optional().nullable(),
});

router.get("/admin/stats", async (_req, res) => {
  try {
    const [programs] = await db.select({ count: sql<number>`COUNT(*)::int` }).from(programsTable);
    const [reviews] = await db.select({ count: sql<number>`COUNT(*)::int` }).from(reviewsTable);
    const [subscribers] = await db.select({ count: sql<number>`COUNT(*)::int` }).from(notificationsTable);
    const [bookmarks] = await db.select({ count: sql<number>`COUNT(DISTINCT ${bookmarksTable.sessionId})::int` }).from(bookmarksTable);
    const [freePrograms] = await db.select({ count: sql<number>`COUNT(*)::int` }).from(programsTable).where(eq(programsTable.isFree, true));
    const topCities = await db.select({ city: programsTable.city, count: sql<number>`COUNT(*)::int` }).from(programsTable).groupBy(programsTable.city).orderBy(sql`COUNT(*) DESC`).limit(5);
    const byCategory = await db.select({ category: programsTable.category, count: sql<number>`COUNT(*)::int` }).from(programsTable).groupBy(programsTable.category).orderBy(sql`COUNT(*) DESC`);
    const byType = await db.select({ type: programsTable.type, count: sql<number>`COUNT(*)::int` }).from(programsTable).groupBy(programsTable.type).orderBy(sql`COUNT(*) DESC`);
    res.json({ totalPrograms: programs?.count ?? 0, totalReviews: reviews?.count ?? 0, totalSubscribers: subscribers?.count ?? 0, uniqueUsers: bookmarks?.count ?? 0, freePrograms: freePrograms?.count ?? 0, topCities, byCategory, byType });
  } catch { res.status(500).json({ error: "Failed to fetch admin stats" }); }
});

router.get("/admin/subscribers", async (_req, res) => {
  try {
    const subscribers = await db.select({ id: notificationsTable.id, email: notificationsTable.email, sessionId: notificationsTable.sessionId, programId: notificationsTable.programId, createdAt: notificationsTable.createdAt, programTitle: programsTable.title }).from(notificationsTable).leftJoin(programsTable, eq(notificationsTable.programId, programsTable.id)).orderBy(desc(notificationsTable.createdAt));
    res.json(subscribers);
  } catch { res.status(500).json({ error: "Failed to fetch subscribers" }); }
});

router.delete("/admin/subscribers/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await db.delete(notificationsTable).where(eq(notificationsTable.id, id));
    res.status(204).send();
  } catch { res.status(500).json({ error: "Failed to delete subscriber" }); }
});

router.get("/admin/reviews", async (_req, res) => {
  try {
    const reviews = await db.select({ id: reviewsTable.id, rating: reviewsTable.rating, comment: reviewsTable.comment, reviewerName: reviewsTable.reviewerName, gradeLevel: reviewsTable.gradeLevel, createdAt: reviewsTable.createdAt, programId: reviewsTable.programId, programTitle: programsTable.title, programCity: programsTable.city }).from(reviewsTable).leftJoin(programsTable, eq(reviewsTable.programId, programsTable.id)).orderBy(desc(reviewsTable.createdAt));
    res.json(reviews);
  } catch { res.status(500).json({ error: "Failed to fetch reviews" }); }
});

router.delete("/admin/reviews/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await db.delete(reviewsTable).where(eq(reviewsTable.id, id));
    res.status(204).send();
  } catch { res.status(500).json({ error: "Failed to delete review" }); }
});

router.get("/admin/programs", async (_req, res) => {
  try {
    const programs = await db.select().from(programsTable).orderBy(desc(programsTable.createdAt));
    res.json(programs);
  } catch { res.status(500).json({ error: "Failed to fetch programs" }); }
});

router.post("/admin/programs", async (req, res) => {
  try {
    const parsed = ProgramBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    const [program] = await db.insert(programsTable).values(parsed.data).returning();
    res.status(201).json(program);
  } catch { res.status(500).json({ error: "Failed to create program" }); }
});

router.put("/admin/programs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const parsed = ProgramBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    const [updated] = await db.update(programsTable).set(parsed.data).where(eq(programsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Program not found" });
    res.json(updated);
  } catch { res.status(500).json({ error: "Failed to update program" }); }
});

router.delete("/admin/programs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await db.delete(programsTable).where(eq(programsTable.id, id));
    res.status(204).send();
  } catch { res.status(500).json({ error: "Failed to delete program" }); }
});

router.put("/admin/change-password", async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body as { currentPassword?: string; newPassword?: string };
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ error: "New password must be at least 8 characters." });
    }
    const actual = await getAdminPassword();
    if (!actual || currentPassword !== actual) {
      return res.status(401).json({ error: "Current password is incorrect." });
    }
    await db
      .insert(adminConfigTable)
      .values({ key: "admin_password", value: newPassword })
      .onConflictDoUpdate({ target: adminConfigTable.key, set: { value: newPassword, updatedAt: sql`NOW()` } });
    res.json({ ok: true });
  } catch { res.status(500).json({ error: "Failed to update password." }); }
});

router.get("/admin/submissions", async (_req, res) => {
  try {
    const submissions = await db.select().from(submissionsTable).orderBy(desc(submissionsTable.createdAt));
    res.json(submissions);
  } catch { res.status(500).json({ error: "Failed to fetch submissions" }); }
});

router.put("/admin/submissions/:id/approve", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [sub] = await db.select().from(submissionsTable).where(eq(submissionsTable.id, id)).limit(1);
    if (!sub) return res.status(404).json({ error: "Submission not found" });
    const [program] = await db.insert(programsTable).values({
      title: sub.title, organization: sub.orgName, category: sub.category,
      type: sub.type, city: sub.city, isFree: sub.isFree, cost: sub.cost,
      gradeMin: sub.gradeMin, gradeMax: sub.gradeMax, description: sub.description,
      applicationUrl: sub.applicationUrl, deadline: sub.deadline,
      startDate: sub.startDate, endDate: sub.endDate,
      careerPathway: sub.careerPathway, tags: [], isFeatured: false,
    }).returning();
    await db.update(submissionsTable).set({ status: "approved" }).where(eq(submissionsTable.id, id));
    res.json({ ok: true, program });
  } catch { res.status(500).json({ error: "Failed to approve submission" }); }
});

router.put("/admin/submissions/:id/reject", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const { notes } = req.body as { notes?: string };
    await db.update(submissionsTable).set({ status: "rejected", adminNotes: notes ?? null }).where(eq(submissionsTable.id, id));
    res.json({ ok: true });
  } catch { res.status(500).json({ error: "Failed to reject submission" }); }
});

router.delete("/admin/submissions/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await db.delete(submissionsTable).where(eq(submissionsTable.id, id));
    res.status(204).send();
  } catch { res.status(500).json({ error: "Failed to delete submission" }); }
});

export default router;
