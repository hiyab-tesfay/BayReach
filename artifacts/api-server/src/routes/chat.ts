import { Router } from "express";
import OpenAI from "openai";
import { z } from "zod";
import { db, programsTable } from "@workspace/db";

const router = Router();
const requestSchema = z.object({
  message: z.string().trim().min(1).max(800),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(1200) })).max(8).default([]),
});

type Program = typeof programsTable.$inferSelect;
const stopWords = new Set(["a", "an", "and", "are", "for", "from", "help", "i", "in", "is", "me", "my", "of", "on", "program", "programs", "the", "to", "with", "want", "yo", "que", "de", "el", "la", "los", "las", "para", "en", "una", "un"]);

function retrievePrograms(message: string, programs: Program[]) {
  const terms = message.toLowerCase().match(/[a-záéíóúñ]{3,}/g)?.filter((term) => !stopWords.has(term)) ?? [];
  return programs
    .map((program) => {
      const searchable = [program.title, program.organization, program.category, program.type, program.city, program.description, program.careerPathway, ...(program.tags ?? [])].filter(Boolean).join(" ").toLowerCase();
      const score = terms.reduce((total, term) => total + (searchable.includes(term) ? 1 : 0), 0) + (program.isFeatured ? .15 : 0);
      return { program, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ program }) => program);
}

function contextFor(programs: Program[]) {
  if (!programs.length) return "No specific program matched the retrieval query. Explain how to use Explore, Map, Quiz, Saved, and Major Matcher instead of inventing a listing.";
  return programs.map((program) => `ID ${program.id}: ${program.title} | ${program.organization} | ${program.category} | ${program.type} | ${program.city} | grades ${program.gradeMin}-${program.gradeMax} | ${program.isFree ? "Free" : program.cost ?? "Cost not listed"} | deadline: ${program.deadline ?? "not listed"} | ${program.description}`).join("\n");
}

router.post("/chat", async (req, res) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please send a short message." });
  // Accept a key pasted with its environment-variable label by mistake, but never
  // expose the value in a response or a log.
  const apiKey = process.env.OPENAI_API_KEY?.trim().replace(/^(?:OPENAI|OPENAPI)_KEY\s*=\s*/i, "");
  if (!apiKey) return res.status(503).json({ error: "Claudio is not configured yet. Add OPENAI_API_KEY to the API server environment." });

  try {
    const allPrograms = await db.select().from(programsTable);
    const programs = retrievePrograms(parsed.data.message, allPrograms);
    const client = new OpenAI({ apiKey });
    const response = await client.responses.create({
      model: process.env.OPENAI_CHAT_MODEL || "gpt-5.6-luna",
      store: false,
      max_output_tokens: 350,
      instructions: `You are Claudio, BayReach's friendly albino alligator guide for Bay Area high school students. Help them navigate this app and find opportunities. Be warm, clear, concise, and encouraging. Use only the retrieved program information below when naming or describing programs. If none were retrieved, offer practical app-navigation help and ask one short clarifying question. Never claim a deadline, eligibility, cost, or availability that is not in the context. Encourage students to verify details on an organization's application page. Do not provide medical, legal, or crisis advice.\n\nRETRIEVED BAYREACH PROGRAMS:\n${contextFor(programs)}`,
      input: [...parsed.data.history.map((item) => ({ role: item.role, content: item.content })), { role: "user" as const, content: parsed.data.message }],
    });
    res.json({ reply: response.output_text || "I couldn't put that into words just now — please try again.", programs: programs.map((program) => ({ id: program.id, title: program.title, organization: program.organization, city: program.city, category: program.category, isFree: program.isFree, deadline: program.deadline })) });
  } catch (error) {
    req.log.error({ error }, "Claudio chat request failed");
    res.status(502).json({ error: "Claudio is taking a quick swamp break. Please try again." });
  }
});

export default router;
