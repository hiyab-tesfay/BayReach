import { Router } from "express";
import { db, bookmarksTable, programsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  ListBookmarksQueryParams,
  CreateBookmarkBody,
  DeleteBookmarkParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/bookmarks", async (req, res) => {
  try {
    const parsed = ListBookmarksQueryParams.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: "sessionId is required" });
    }

    const bookmarks = await db
      .select()
      .from(bookmarksTable)
      .where(eq(bookmarksTable.sessionId, parsed.data.sessionId));

    const withPrograms = await Promise.all(
      bookmarks.map(async (b) => {
        const [program] = await db
          .select()
          .from(programsTable)
          .where(eq(programsTable.id, b.programId));
        return { ...b, program: program ?? null };
      })
    );

    res.json(withPrograms);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch bookmarks" });
  }
});

router.post("/bookmarks", async (req, res) => {
  try {
    const parsed = CreateBookmarkBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid input" });
    }

    const existing = await db
      .select()
      .from(bookmarksTable)
      .where(
        and(
          eq(bookmarksTable.programId, parsed.data.programId),
          eq(bookmarksTable.sessionId, parsed.data.sessionId)
        )
      );

    if (existing.length > 0) {
      return res.status(201).json(existing[0]);
    }

    const [bookmark] = await db
      .insert(bookmarksTable)
      .values(parsed.data)
      .returning();

    res.status(201).json(bookmark);
  } catch (err) {
    res.status(500).json({ error: "Failed to create bookmark" });
  }
});

router.delete("/bookmarks/:id", async (req, res) => {
  try {
    const parsed = DeleteBookmarkParams.safeParse({ id: parseInt(req.params.id) });
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid id" });
    }

    await db.delete(bookmarksTable).where(eq(bookmarksTable.id, parsed.data.id));
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Failed to delete bookmark" });
  }
});

export default router;
