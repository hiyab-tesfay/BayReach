import { categoriesTable, db, pool, programsTable } from "./index";

function dateAfter(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

const categories = [
  { name: "STEM", slug: "stem", icon: "⚙️", description: "Science, technology, engineering, and math opportunities." },
  { name: "Arts", slug: "arts", icon: "🎨", description: "Creative and performing arts opportunities." },
  { name: "Leadership", slug: "leadership", icon: "🌟", description: "Civic engagement and leadership programs." },
  { name: "Community", slug: "community", icon: "🤝", description: "Volunteer and community-service opportunities." },
];

// Clearly marked demo records: replace these with verified opportunities before launch.
const programs = [
  {
    title: "BayReach Demo: Future Coders Lab",
    organization: "BayReach Demo Partners",
    category: "stem",
    type: "internship",
    city: "Oakland",
    district: "East Bay",
    isFree: true,
    cost: null,
    gradeMin: 9,
    gradeMax: 12,
    description: "A demonstration summer technology program where students explore web development, design, and career planning.",
    applicationUrl: "https://example.com/bayreach-demo-coders",
    deadline: dateAfter(12),
    startDate: dateAfter(35),
    endDate: dateAfter(75),
    careerPathway: "Technology",
    tags: ["coding", "technology", "summer"],
    latitude: 37.8044,
    longitude: -122.2712,
    isFeatured: true,
    imageUrl: null,
  },
  {
    title: "BayReach Demo: Climate Action Fellows",
    organization: "BayReach Demo Partners",
    category: "stem",
    type: "volunteer",
    city: "San Francisco",
    district: "San Francisco",
    isFree: true,
    cost: null,
    gradeMin: 10,
    gradeMax: 12,
    description: "A demonstration project for students interested in environmental science, local research, and community action.",
    applicationUrl: "https://example.com/bayreach-demo-climate",
    deadline: dateAfter(20),
    startDate: dateAfter(42),
    endDate: dateAfter(84),
    careerPathway: "Environmental Science",
    tags: ["climate", "science", "volunteer"],
    latitude: 37.7749,
    longitude: -122.4194,
    isFeatured: true,
    imageUrl: null,
  },
  {
    title: "BayReach Demo: Youth Arts Studio",
    organization: "BayReach Demo Partners",
    category: "arts",
    type: "summer_program",
    city: "San Jose",
    district: "South Bay",
    isFree: false,
    cost: "$25 demo fee",
    gradeMin: 9,
    gradeMax: 12,
    description: "A demonstration arts program featuring digital illustration, storytelling, and a student showcase.",
    applicationUrl: "https://example.com/bayreach-demo-arts",
    deadline: dateAfter(28),
    startDate: dateAfter(50),
    endDate: dateAfter(90),
    careerPathway: "Arts and Media",
    tags: ["art", "design", "media"],
    latitude: 37.3382,
    longitude: -121.8863,
    isFeatured: true,
    imageUrl: null,
  },
  {
    title: "BayReach Demo: Student Civic Leaders",
    organization: "BayReach Demo Partners",
    category: "leadership",
    type: "leadership_program",
    city: "Berkeley",
    district: "East Bay",
    isFree: true,
    cost: null,
    gradeMin: 11,
    gradeMax: 12,
    description: "A demonstration leadership cohort for practicing public speaking, teamwork, and community project design.",
    applicationUrl: "https://example.com/bayreach-demo-leadership",
    deadline: dateAfter(16),
    startDate: dateAfter(38),
    endDate: dateAfter(68),
    careerPathway: "Public Service",
    tags: ["leadership", "civic", "community"],
    latitude: 37.8715,
    longitude: -122.273,
    isFeatured: false,
    imageUrl: null,
  },
  {
    title: "BayReach Demo: Community Health Volunteers",
    organization: "BayReach Demo Partners",
    category: "community",
    type: "volunteer",
    city: "San Mateo",
    district: "Peninsula",
    isFree: true,
    cost: null,
    gradeMin: 9,
    gradeMax: 12,
    description: "A demonstration volunteer opportunity focused on event support, outreach, and health-resource awareness.",
    applicationUrl: "https://example.com/bayreach-demo-health",
    deadline: dateAfter(8),
    startDate: dateAfter(30),
    endDate: dateAfter(60),
    careerPathway: "Health Science",
    tags: ["health", "service", "community"],
    latitude: 37.563,
    longitude: -122.3255,
    isFeatured: false,
    imageUrl: null,
  },
];

async function seed() {
  await db.insert(categoriesTable).values(categories).onConflictDoNothing();

  const existing = await db.select({ title: programsTable.title }).from(programsTable);
  const existingTitles = new Set(existing.map((program) => program.title));
  const newPrograms = programs.filter((program) => !existingTitles.has(program.title));

  if (newPrograms.length > 0) {
    await db.insert(programsTable).values(newPrograms);
  }

  console.log(`Seeded ${categories.length} categories and ${newPrograms.length} demo opportunities.`);
}

try {
  await seed();
} finally {
  await pool.end();
}
