import { Router } from "express";
import { db, notificationsTable, programsTable, bookmarksTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { z } from "zod/v4";

const router = Router();

const SubscribeBody = z.object({
  email: z
    .string()
    .email("Please enter a valid email address.")
    .max(254, "Email address is too long.")
    .transform((e) => e.trim().toLowerCase()),
  sessionId: z.string().min(1).max(128),
  programId: z.number().int().positive().optional(),
});

router.post("/notifications/subscribe", async (req, res) => {
  try {
    const parsed = SubscribeBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    }

    const { email, sessionId, programId } = parsed.data;

    if (programId) {
      const [program] = await db
        .select({ id: programsTable.id })
        .from(programsTable)
        .where(eq(programsTable.id, programId));
      if (!program) {
        return res.status(404).json({ error: "Program not found" });
      }
    }

    const existing = await db
      .select()
      .from(notificationsTable)
      .where(
        and(
          eq(notificationsTable.email, email),
          programId
            ? eq(notificationsTable.programId, programId)
            : eq(notificationsTable.sessionId, sessionId)
        )
      );

    if (existing.length > 0) {
      return res.status(200).json({ message: "Already subscribed", notification: existing[0] });
    }

    const [notification] = await db
      .insert(notificationsTable)
      .values({ email, sessionId, programId: programId ?? null })
      .returning();

    res.status(201).json({ message: "Subscribed successfully", notification });
  } catch (err) {
    res.status(500).json({ error: "Failed to subscribe" });
  }
});

router.get("/notifications/count", async (req, res) => {
  try {
    const sessionId = req.query["sessionId"] as string;
    if (!sessionId || sessionId.length > 128) {
      return res.status(400).json({ error: "sessionId required" });
    }

    const notifications = await db
      .select()
      .from(notificationsTable)
      .where(eq(notificationsTable.sessionId, sessionId));

    const programsWithDeadlines = await db
      .select({
        programId: bookmarksTable.programId,
        deadline: programsTable.deadline,
        title: programsTable.title,
      })
      .from(bookmarksTable)
      .innerJoin(programsTable, eq(bookmarksTable.programId, programsTable.id))
      .where(eq(bookmarksTable.sessionId, sessionId));

    const deadlineSoon = programsWithDeadlines.filter((p) => {
      if (!p.deadline) return false;
      const deadlineDate = new Date(p.deadline);
      const daysLeft = Math.ceil((deadlineDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return daysLeft >= 0 && daysLeft <= 30;
    });

    res.json({ count: notifications.length, deadlineSoon });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch notification status" });
  }
});

export default router;
