import { Router } from "express";
import { db, programsTable, reviewsTable } from "@workspace/db";
import { eq, like, and, gte, lte, sql, or } from "drizzle-orm";
import {
  ListProgramsQueryParams,
  GetProgramParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/programs/featured", async (req, res) => {
  try {
    const featured = await db
      .select()
      .from(programsTable)
      .where(eq(programsTable.isFeatured, true))
      .limit(6);

    const withRatings = await attachRatings(featured);
    res.json(withRatings);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch featured programs" });
  }
});

router.get("/programs/deadline-soon", async (req, res) => {
  try {
    const today = new Date();
    const in30Days = new Date();
    in30Days.setDate(today.getDate() + 30);
    const todayStr = today.toISOString().split("T")[0];
    const in30Str = in30Days.toISOString().split("T")[0];

    const programs = await db
      .select()
      .from(programsTable)
      .where(
        and(
          sql`${programsTable.deadline} IS NOT NULL`,
          sql`${programsTable.deadline} >= ${todayStr}`,
          sql`${programsTable.deadline} <= ${in30Str}`
        )
      )
      .orderBy(programsTable.deadline)
      .limit(10);

    const withRatings = await attachRatings(programs);
    res.json(withRatings);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch programs" });
  }
});

router.get("/programs", async (req, res) => {
  try {
    const parsed = ListProgramsQueryParams.safeParse(req.query);
    const params = parsed.success ? parsed.data : {};

    const conditions: ReturnType<typeof eq>[] = [];

    if (params.city) {
      conditions.push(eq(programsTable.city, params.city));
    }
    if (params.category) {
      conditions.push(eq(programsTable.category, params.category));
    }
    if (params.type) {
      conditions.push(eq(programsTable.type, params.type));
    }
    if (params.careerPathway) {
      conditions.push(eq(programsTable.careerPathway, params.careerPathway));
    }
    if (params.isFree !== undefined) {
      const isFreeVal = String(params.isFree) === "true";
      conditions.push(eq(programsTable.isFree, isFreeVal));
    }
    if (params.gradeLevel) {
      const grade = parseInt(String(params.gradeLevel));
      if (!isNaN(grade)) {
        conditions.push(lte(programsTable.gradeMin, grade));
        conditions.push(gte(programsTable.gradeMax, grade));
      }
    }

    let query = db.select().from(programsTable);

    if (params.search) {
      const searchTerm = `%${params.search}%`;
      const searchCondition = or(
        like(programsTable.title, searchTerm),
        like(programsTable.organization, searchTerm),
        like(programsTable.description, searchTerm),
        like(programsTable.city, searchTerm)
      );
      if (conditions.length > 0) {
        // @ts-ignore
        query = query.where(and(...conditions, searchCondition));
      } else {
        // @ts-ignore
        query = query.where(searchCondition);
      }
    } else if (conditions.length > 0) {
      // @ts-ignore
      query = query.where(and(...conditions));
    }

    const programs = await query.orderBy(programsTable.isFeatured, programsTable.createdAt);
    const withRatings = await attachRatings(programs);
    res.json(withRatings);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch programs" });
  }
});

router.get("/programs/:id", async (req, res) => {
  try {
    const parsed = GetProgramParams.safeParse({ id: parseInt(req.params.id) });
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const [program] = await db
      .select()
      .from(programsTable)
      .where(eq(programsTable.id, parsed.data.id));

    if (!program) {
      return res.status(404).json({ error: "Program not found" });
    }

    const withRatings = await attachRatings([program]);
    res.json(withRatings[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch program" });
  }
});

async function attachRatings(programs: typeof programsTable.$inferSelect[]) {
  if (programs.length === 0) return programs;

  const ids = programs.map((p) => p.id);

  const ratingsResult = await db
    .select({
      programId: reviewsTable.programId,
      avgRating: sql<number>`AVG(${reviewsTable.rating})::float`,
      count: sql<number>`COUNT(*)::int`,
    })
    .from(reviewsTable)
    .where(sql`${reviewsTable.programId} = ANY(${sql.raw(`ARRAY[${ids.join(",")}]`)})`)
    .groupBy(reviewsTable.programId);

  const ratingsMap = new Map(
    ratingsResult.map((r) => [r.programId, { avg: r.avgRating, count: r.count }])
  );

  return programs.map((p) => {
    const rating = ratingsMap.get(p.id);
    return {
      ...p,
      averageRating: rating ? Math.round(rating.avg * 10) / 10 : null,
      reviewCount: rating ? rating.count : 0,
    };
  });
}

export default router;
