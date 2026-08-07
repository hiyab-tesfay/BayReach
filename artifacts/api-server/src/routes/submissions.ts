import { Router } from "express";
import { db, submissionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod/v4";

const router = Router();

const SubmitBody = z.object({
  orgName: z.string().min(1).max(200),
  contactName: z.string().min(1).max(200),
  contactEmail: z.string().email(),
  title: z.string().min(1).max(200),
  category: z.string().min(1).max(100),
  type: z.string().min(1).max(100),
  city: z.string().min(1).max(100),
  isFree: z.boolean().default(false),
  cost: z.string().max(100).optional().nullable(),
  gradeMin: z.number().int().min(9).max(12).default(9),
  gradeMax: z.number().int().min(9).max(12).default(12),
  description: z.string().min(10).max(5000),
  applicationUrl: z.string().url(),
  deadline: z.string().optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  careerPathway: z.string().max(200).optional().nullable(),
});

router.post("/submissions", async (req, res) => {
  try {
    const parsed = SubmitBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    }
    await db.insert(submissionsTable).values({ ...parsed.data, status: "pending" });
    res.status(201).json({ ok: true, message: "Submission received! We'll review it shortly." });
  } catch {
    res.status(500).json({ error: "Failed to submit. Please try again." });
  }
});

export default router;
