import { pgTable, serial, text, boolean, integer, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const programsTable = pgTable("programs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  organization: text("organization").notNull(),
  category: text("category").notNull(),
  type: text("type").notNull(),
  city: text("city").notNull(),
  district: text("district"),
  isFree: boolean("is_free").notNull().default(false),
  cost: text("cost"),
  gradeMin: integer("grade_min").notNull().default(9),
  gradeMax: integer("grade_max").notNull().default(12),
  description: text("description").notNull(),
  applicationUrl: text("application_url").notNull(),
  deadline: text("deadline"),
  startDate: text("start_date"),
  endDate: text("end_date"),
  careerPathway: text("career_pathway"),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  latitude: real("latitude"),
  longitude: real("longitude"),
  isFeatured: boolean("is_featured").notNull().default(false),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertProgramSchema = createInsertSchema(programsTable).omit({ id: true, createdAt: true });
export type InsertProgram = z.infer<typeof insertProgramSchema>;
export type Program = typeof programsTable.$inferSelect;
