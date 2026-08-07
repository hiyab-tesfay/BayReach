import { Router } from "express";
import { db, reviewsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListReviewsQueryParams,
  CreateReviewBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/reviews", async (req, res) => {
  try {
    const parsed = ListReviewsQueryParams.safeParse({
      programId: parseInt(String(req.query.programId)),
    });
    if (!parsed.success) {
      return res.status(400).json({ error: "programId is required" });
    }

    const reviews = await db
      .select()
      .from(reviewsTable)
      .where(eq(reviewsTable.programId, parsed.data.programId))
      .orderBy(reviewsTable.createdAt);

    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

router.post("/reviews", async (req, res) => {
  try {
    const parsed = CreateReviewBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid input" });
    }

    if (parsed.data.rating < 1 || parsed.data.rating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5" });
    }

    const [review] = await db
      .insert(reviewsTable)
      .values(parsed.data)
      .returning();

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ error: "Failed to create review" });
  }
});

export default router;
