import { Router } from "express";
import { db, programsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { GetRecommendationsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/recommendations", async (req, res) => {
  try {
    const parsed = GetRecommendationsQueryParams.safeParse(req.query);
    const params = parsed.success ? parsed.data : {};

    const interestCategories = params.interests
      ? params.interests.split(",").map((s) => s.trim())
      : [];

    let programs = await db.select().from(programsTable).limit(100);

    if (interestCategories.length > 0) {
      programs = programs.filter((p) =>
        interestCategories.includes(p.category) ||
        interestCategories.some((cat) => p.tags && (p.tags as string[]).includes(cat))
      );
    }

    if (params.city) {
      const cityFiltered = programs.filter((p) => p.city === params.city);
      if (cityFiltered.length > 0) programs = cityFiltered;
    }

    if (params.gradeLevel) {
      const grade = parseInt(String(params.gradeLevel));
      if (!isNaN(grade)) {
        programs = programs.filter(
          (p) => p.gradeMin <= grade && p.gradeMax >= grade
        );
      }
    }

    programs = programs.slice(0, 12);

    res.json(programs.map((p) => ({ ...p, averageRating: null, reviewCount: 0 })));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch recommendations" });
  }
});

export default router;
