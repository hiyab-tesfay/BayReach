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
// Real Bay Area high school programs, formatted for your database.
// Notes:
// - Deadlines/dates below reflect each program's typical annual cycle. Since most
//   2026 cycles have already closed (today is Aug 2026), dates are projected to the
//   NEXT upcoming cycle based on the program's historical pattern (confirm on the
//   official site closer to the time, since exact dates shift year to year).
// - All applicationUrl values are the program's official page.


const programs = [
 // ---------------- STEM ----------------
  {
    title: "Genomics Research Internship Program at Stanford (GRIPS)",
    organization: "Stanford University",
    category: "stem",
    type: "internship",
    city: "Stanford",
    district: "Peninsula",
    isFree: true,
    cost: null,
    gradeMin: 10,
    gradeMax: 12,
    description:
      "An eight-week, 20-hour research internship for Bay Area high schoolers in computational genetics and genomics, placing students in a Stanford research lab under a mentor with professional development and community-building activities.",
    applicationUrl: "https://eso.stanford.edu/programs/high-school-students",
    deadline: "2027-02-15",
    startDate: "2027-06-14",
    endDate: "2027-08-06",
    careerPathway: "Biotechnology & Genomics",
    tags: ["genomics", "research", "biotech", "stem", "internship"],
    latitude: 37.4275,
    longitude: -122.1697,
    isFeatured: true,
    imageUrl: null,
  },
  {
    title: "Stanford Institutes of Medicine Summer Research Program (SIMR)",
    organization: "Stanford School of Medicine",
    category: "stem",
    type: "internship",
    city: "Stanford",
    district: "Peninsula",
    isFree: true,
    cost: "$50 application fee (waived if household income is under $80,000 or by request)",
    gradeMin: 11,
    gradeMax: 12,
    description:
      "A highly selective eight-week research internship (about 50 students/year) where high school juniors and seniors conduct hands-on biomedical research with Stanford faculty and postdocs in immunology, cancer biology, stem cell/regenerative medicine, neuroscience, cardiovascular science, genetics, bioinformatics, or bioengineering, culminating in a research poster session.",
    applicationUrl: "https://simr.stanford.edu/",
    deadline: "2027-02-20",
    startDate: "2027-06-07",
    endDate: "2027-07-30",
    careerPathway: "Biomedical Research",
    tags: ["research", "medicine", "biology", "internship", "stem"],
    latitude: 37.4275,
    longitude: -122.1697,
    isFeatured: true,
    imageUrl: null,
  },
  {
    title: "Berkeley Lab Design and Application Program (BLDAP)",
    organization: "Lawrence Berkeley National Laboratory",
    category: "stem",
    type: "summer_program",
    city: "Berkeley",
    district: "East Bay",
    isFree: true,
    cost: null,
    gradeMin: 10,
    gradeMax: 11,
    description:
      "A project-based STEM program for 10th-11th graders that develops 21st-century skills, teaches participants about Berkeley Lab's business and research activities, provides college and career guidance, and helps students build a STEM network in a real research environment.",
    applicationUrl: "https://k12education.lbl.gov/programs/high-school",
    deadline: "2027-02-02",
    startDate: "2027-06-15",
    endDate: "2027-08-06",
    careerPathway: "Science & Research",
    tags: ["stem", "national lab", "mentorship", "career exploration"],
    latitude: 37.8756,
    longitude: -122.2508,
    isFeatured: false,
    imageUrl: null,
  },
  {
    title: "SFUSD Summer Internship Program",
    organization: "San Francisco Unified School District",
    category: "stem",
    type: "internship",
    city: "San Francisco",
    district: "San Francisco",
    isFree: true,
    cost: null,
    gradeMin: 10,
    gradeMax: 12,
    description:
      "A paid, six-week (sometimes up to nine-week) summer internship placing SFUSD sophomores, juniors, and seniors with industry mentors across sectors including computer science, biotech, health, architecture, engineering, and media arts. Interns work 16-20 hours/week and are paid directly by the district.",
    applicationUrl: "https://www.sfusd.edu/internships/available",
    deadline: "2027-04-15",
    startDate: "2027-06-15",
    endDate: "2027-08-01",
    careerPathway: "Technology & Career Exploration",
    tags: ["internship", "paid", "career exploration", "technology"],
    latitude: 37.7749,
    longitude: -122.4194,
    isFeatured: true,
    imageUrl: null,
  },

  // ---------------- LEADERSHIP ----------------
  {
    title: "Exploring Leadership",
    organization: "Coro Northern California",
    category: "leadership",
    type: "leadership_program",
    city: "San Francisco",
    district: "San Francisco",
    isFree: false,
    cost: "Financial aid available; contact Coro for details",
    gradeMin: 10,
    gradeMax: 12,
    description:
      "A five-week summer program (Mon-Fri) that trains high school students to become active citizens and community leaders. Youth Fellows build critical thinking and facilitation skills through Coro's leadership modules, complete an internship at a nonprofit, business, or government agency, and design and deliver a community action project.",
    applicationUrl: "https://coronorcal.org/program/exploring-leadership/",
    deadline: "2027-03-01",
    startDate: "2027-06-21",
    endDate: "2027-07-29",
    careerPathway: "Civic Leadership",
    tags: ["leadership", "internship", "civic engagement", "community"],
    latitude: 37.7749,
    longitude: -122.4194,
    isFeatured: true,
    imageUrl: null,
  },
  {
    title: "Norman Mineta Bay Area High School Academy",
    organization: "Metropolitan Transportation Commission / Bay Area Metro",
    category: "leadership",
    type: "leadership_program",
    city: "San Francisco",
    district: "San Francisco",
    isFree: true,
    cost: null,
    gradeMin: 9,
    gradeMax: 12,
    description:
      "A paid, four-week summer academy introducing Bay Area high schoolers to careers in public service and regional leadership. Students explore how agencies shape decisions on transportation, housing, air quality, and environmental justice through weekly virtual sessions, then present a final project at an in-person capstone event at the Bay Area Metro Center.",
    applicationUrl: "https://mtc.one/SummerAcademy2026",
    deadline: "2027-04-26",
    startDate: "2027-07-01",
    endDate: "2027-07-30",
    careerPathway: "Public Service & Policy",
    tags: ["leadership", "public policy", "government", "paid"],
    latitude: 37.7793,
    longitude: -122.3945,
    isFeatured: false,
    imageUrl: null,
  },
  {
    title: "HandsOn Tomorrow",
    organization: "HandsOn Bay Area",
    category: "leadership",
    type: "leadership_program",
    city: "Walnut Creek",
    district: "East Bay",
    isFree: false,
    cost: "Program fee (scholarships available); contact HandsOn Bay Area for current pricing",
    gradeMin: 9,
    gradeMax: 12,
    description:
      "A two-week service-learning and leadership summer program in which Bay Area teens visit and volunteer with several local nonprofits, earning community service hours while building the skills to become community leaders.",
    applicationUrl: "https://www.handsonbayarea.org/youth",
    deadline: "2027-06-01",
    startDate: "2027-07-06",
    endDate: "2027-07-17",
    careerPathway: "Community Leadership",
    tags: ["leadership", "volunteer", "nonprofit", "service"],
    latitude: 37.9101,
    longitude: -122.0652,
    isFeatured: false,
    imageUrl: null,
  },

  // ---------------- COMMUNITY ----------------
  {
    title: "HandsOn Bay Area Youth Volunteer Council",
    organization: "HandsOn Bay Area",
    category: "community",
    type: "volunteer",
    city: "San Francisco",
    district: "San Francisco",
    isFree: true,
    cost: null,
    gradeMin: 9,
    gradeMax: 12,
    description:
      "A year-round council for motivated high school students to take community service to the next level, building leadership skills and engaging with peers while supporting HandsOn Bay Area's ongoing volunteer projects across the region.",
    applicationUrl: "https://www.handsonbayarea.org/youth",
    deadline: "2027-09-01",
    startDate: "2027-09-15",
    endDate: "2028-06-01",
    careerPathway: "Nonprofit & Community Service",
    tags: ["volunteer", "community service", "leadership", "year-round"],
    latitude: 37.7749,
    longitude: -122.4194,
    isFeatured: false,
    imageUrl: null,
  },
  {
    title: "LINC: Summer of Outdoor Leadership (SOL)",
    organization: "Golden Gate National Parks Conservancy",
    category: "community",
    type: "leadership_program",
    city: "San Francisco",
    district: "San Francisco",
    isFree: true,
    cost: null,
    gradeMin: 9,
    gradeMax: 12,
    description:
      "A free, six-week paid summer program (up to $2,400) that builds leadership through outdoor activities, community building, service learning, camping and kayaking trips, and career development workshops. Open to Bay Area teens with no prior outdoor experience required.",
    applicationUrl: "https://www.parksconservancy.org/programs/linc-summer-high-school-program",
    deadline: "2027-03-15",
    startDate: "2027-06-15",
    endDate: "2027-07-30",
    careerPathway: "Environmental Leadership",
    tags: ["outdoors", "leadership", "paid", "environment", "community"],
    latitude: 37.7989,
    longitude: -122.4662,
    isFeatured: true,
    imageUrl: null,
  },
  {
    title: "Red Cross Clubs (Youth Volunteers)",
    organization: "American Red Cross - Northern California Coastal Region",
    category: "community",
    type: "volunteer",
    city: "San Francisco",
    district: "San Francisco",
    isFree: true,
    cost: null,
    gradeMin: 9,
    gradeMax: 12,
    description:
      "School-based clubs led by high school students who serve their community through Red Cross service projects, disaster and emergency preparedness education, and leadership training held throughout the school year.",
    applicationUrl:
      "https://www.redcross.org/local/california/northern-california-coastal/volunteer/youth-volunteers.html",
    deadline: "2027-09-30",
    startDate: "2027-09-01",
    endDate: "2028-06-01",
    careerPathway: "Emergency Services & Public Health",
    tags: ["volunteer", "community service", "emergency preparedness", "year-round"],
    latitude: 37.7749,
    longitude: -122.4194,
    isFeatured: false,
    imageUrl: null,
  },

  // ---------------- ARTS ----------------
  {
    title: "OSA Summer Arts Academy",
    organization: "Oakland School for the Arts",
    category: "arts",
    type: "summer_program",
    city: "Oakland",
    district: "East Bay",
    isFree: false,
    cost: "Varies by academy/session; contact OSA for current tuition and financial aid",
    gradeMin: 9,
    gradeMax: 12,
    description:
      "A fully immersive summer arts experience in downtown Oakland offering academies such as dance (ballet, modern, hip-hop, African diasporic movement) and fashion design, taught by working artists, with each session culminating in a student showcase.",
    applicationUrl: "https://www.oakarts.org/ENROLLMENT/OSA-Summer-Arts-Academy/index.html",
    deadline: "2027-05-15",
    startDate: "2027-06-01",
    endDate: "2027-06-26",
    careerPathway: "Performing & Visual Arts",
    tags: ["arts", "dance", "fashion design", "performance"],
    latitude: 37.8044,
    longitude: -122.2712,
    isFeatured: false,
    imageUrl: null,
  },
  {
    title: "Camp Kala Summer Youth Arts Program (Teen Camp)",
    organization: "Kala Art Institute",
    category: "arts",
    type: "summer_program",
    city: "Berkeley",
    district: "East Bay",
    isFree: false,
    cost: "$380-$475/week depending on session length; limited tuition assistance available",
    gradeMin: 9,
    gradeMax: 12,
    description:
      "One-week visual arts camps for teens ages 11-17 at Berkeley's Kala Art Institute, offering studio instruction in printmaking and other visual art forms with working artist instructors; limited tuition assistance is available for families who qualify.",
    applicationUrl: "https://www.kala.org/education/camp-kala/",
    deadline: "2027-03-15",
    startDate: "2027-06-07",
    endDate: "2027-08-06",
    careerPathway: "Visual Arts",
    tags: ["arts", "printmaking", "studio art", "summer camp"],
    latitude: 37.8716,
    longitude: -122.2971,
    isFeatured: false,
    imageUrl: null,
  },
  // ---------------- STEM (Hack the Hood - Fall cohort) ----------------
  // NOTE: Hack the Hood's official programs page (hackthehood.org/programs) currently
  // publishes confirmed dates only for the Summer 2026 cohort of build.ai and build:
  // Data Science (June 8 - Aug 27, 2026). It does not yet list separate fall-cohort
  // dates for these two specific programs. The dates below are estimated based on
  // Hack the Hood's confirmed Fall 2026 term for its sibling program, Hustle 2.0
  // (Sept 28 - Dec 17, 2026), since Hack the Hood runs its Hustle/Build/Build.AI
  // track on a shared seasonal cadence. Confirm exact fall dates and the deadline
  // directly on hackthehood.org/programs or via their apply link before publishing.
  {
    title: "build.ai: AI Foundations (Fall Cohort)",
    organization: "Hack the Hood",
    category: "stem",
    type: "internship",
    city: "Oakland",
    district: "East Bay",
    isFree: true,
    cost: null,
    gradeMin: 9,
    gradeMax: 12,
    description:
      "A free, cohort-based program teaching generative and agentic AI foundations - prompt engineering, AI-assisted coding, building chatbots/agents, and responsible/ethical AI use - through hands-on projects, mentorship, and career exposure with tech professionals. Participants receive a $500 learning stipend and a free laptop, and build a portfolio geared toward AI/data career pathways.",
    applicationUrl: "https://www.hackthehood.org/programs",
    deadline: "2026-09-14",
    startDate: "2026-09-28",
    endDate: "2026-12-17",
    careerPathway: "Artificial Intelligence & Emerging Tech",
    tags: ["AI", "coding", "technology", "stipend", "portfolio"],
    latitude: 37.8085,
    longitude: -122.2685,
    isFeatured: true,
    imageUrl: null,
  },
  {
    title: "build: Data Science (Fall Cohort)",
    organization: "Hack the Hood",
    category: "stem",
    type: "internship",
    city: "Oakland",
    district: "East Bay",
    isFree: true,
    cost: null,
    gradeMin: 9,
    gradeMax: 12,
    description:
      "A free, cohort-based program for students with existing Python skills (from Hustle, AP CS, or self-teaching) that builds data science and analytics skills - data collection, analysis, and visualization framed around social-justice case studies - alongside lectures, industry career-exposure panels, and peer learning. Participants receive a $500 learning stipend and a free laptop, and complete a project for their tech portfolio.",
    applicationUrl: "https://www.hackthehood.org/programs",
    deadline: "2026-09-14",
    startDate: "2026-09-28",
    endDate: "2026-12-17",
    careerPathway: "Data Science & Analytics",
    tags: ["data science", "python", "coding", "technology", "stipend"],
    latitude: 37.8085,
    longitude: -122.2685,
    isFeatured: true,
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
