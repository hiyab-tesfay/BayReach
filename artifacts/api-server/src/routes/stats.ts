import { Router } from "express";
import { db, programsTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";

const router = Router();

router.get("/stats/overview", async (req, res) => {
  try {
    const [total] = await db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(programsTable);

    const [free] = await db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(programsTable)
      .where(eq(programsTable.isFree, true));

    const [cities] = await db
      .select({ count: sql<number>`COUNT(DISTINCT ${programsTable.city})::int` })
      .from(programsTable);

    const [scholarships] = await db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(programsTable)
      .where(eq(programsTable.type, "scholarship"));

    const today = new Date();
    const in30Days = new Date();
    in30Days.setDate(today.getDate() + 30);
    const todayStr = today.toISOString().split("T")[0];
    const in30Str = in30Days.toISOString().split("T")[0];

    const [deadlineSoon] = await db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(programsTable)
      .where(
        and(
          sql`${programsTable.deadline} IS NOT NULL`,
          sql`${programsTable.deadline} >= ${todayStr}`,
          sql`${programsTable.deadline} <= ${in30Str}`
        )
      );

    res.json({
      totalPrograms: total?.count ?? 0,
      freePrograms: free?.count ?? 0,
      totalCities: cities?.count ?? 0,
      totalScholarships: scholarships?.count ?? 0,
      deadlineSoon: deadlineSoon?.count ?? 0,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

router.get("/stats/by-city", async (req, res) => {
  try {
    const cityCoords: Record<string, { lat: number; lng: number }> = {
      "Oakland": { lat: 37.8044, lng: -122.2712 },
      "San Francisco": { lat: 37.7749, lng: -122.4194 },
      "San Jose": { lat: 37.3382, lng: -121.8863 },
      "Berkeley": { lat: 37.8715, lng: -122.2730 },
      "Fremont": { lat: 37.5485, lng: -121.9886 },
      "Alameda": { lat: 37.7652, lng: -122.2416 },
      "Richmond": { lat: 37.9358, lng: -122.3477 },
      "Hayward": { lat: 37.6688, lng: -122.0808 },
      "Palo Alto": { lat: 37.4419, lng: -122.1430 },
      "Sunnyvale": { lat: 37.3688, lng: -122.0363 },
      "Santa Clara": { lat: 37.3541, lng: -121.9552 },
      "Daly City": { lat: 37.6879, lng: -122.4702 },
      "San Mateo": { lat: 37.5630, lng: -122.3255 },
      "Redwood City": { lat: 37.4852, lng: -122.2364 },
    };

    const results = await db
      .select({
        city: programsTable.city,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(programsTable)
      .groupBy(programsTable.city)
      .orderBy(sql`COUNT(*) DESC`);

    const withCoords = results.map((r) => ({
      city: r.city,
      count: r.count,
      latitude: cityCoords[r.city]?.lat ?? null,
      longitude: cityCoords[r.city]?.lng ?? null,
    }));

    res.json(withCoords);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch city stats" });
  }
});

export default router;
