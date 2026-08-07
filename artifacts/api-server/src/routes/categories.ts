import { Router } from "express";
import { db, categoriesTable, programsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/categories", async (req, res) => {
  try {
    const categories = await db.select().from(categoriesTable);

    const withCounts = await Promise.all(
      categories.map(async (cat) => {
        const [result] = await db
          .select({ count: sql<number>`COUNT(*)::int` })
          .from(programsTable)
          .where(eq(programsTable.category, cat.slug));
        return {
          ...cat,
          count: result?.count ?? 0,
        };
      })
    );

    res.json(withCounts);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

export default router;
