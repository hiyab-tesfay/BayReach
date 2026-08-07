import { pgTable, serial, text, boolean, integer, timestamp } from "drizzle-orm/pg-core";

export const submissionsTable = pgTable("submissions", {
  id: serial("id").primaryKey(),
  status: text("status").notNull().default("pending"),
  orgName: text("org_name").notNull(),
  contactName: text("contact_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  type: text("type").notNull(),
  city: text("city").notNull(),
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
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Submission = typeof submissionsTable.$inferSelect;
