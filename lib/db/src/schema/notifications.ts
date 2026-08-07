import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { programsTable } from "./programs";

export const notificationsTable = pgTable("notifications", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  programId: integer("program_id").references(() => programsTable.id, { onDelete: "cascade" }),
  sessionId: text("session_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertNotificationSchema = createInsertSchema(notificationsTable)
  .omit({ id: true, createdAt: true })
  .extend({
    email: z.string().email().max(254),
    sessionId: z.string().min(1).max(128),
    programId: z.number().int().positive().optional(),
  });

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notificationsTable.$inferSelect;
