export const SERVICES = [
  {
    slug: "estimation",
    href: "/services#estimation",
    title: "Estimation",
    headline: "Quantities and costs before you bid.",
    copy: "Material takeoffs, trade estimates, conceptual budgets, bid filing, and bid leveling from the drawings you already have.",
    story: "Quantities stay tied to the sheets, specs, and addenda you will bid.",
    audience: "GCs, trades, and owners preparing a bid or an early budget.",
    image: "/services/service-takeoff.jpg",
    alt: "Drawings and a takeoff sheet on a desk",
    focal: "22% 42%",
    secondary: {
      image: "/services/service-estimate.jpg",
      alt: "Estimator reviewing quantities against drawings",
      focal: "50% 45%",
    },
    inputs: ["PDF or CAD drawings", "Specifications and addenda", "Bid form and due date", "Trade scope, if it is a package bid"],
    process: [
      { title: "Read the set", detail: "Sheets, specs, and addenda in one pass." },
      { title: "Take off the work", detail: "Quantities by trade, assembly, and sheet." },
      { title: "Price and level", detail: "A trade estimate, conceptual budget, or bid tab." },
    ],
    handoff: "A quantity workbook by sheet, a priced estimate or budget, and a bid tab when more than one number is in play.",
    offerings: [
      { name: "Material and quantity takeoffs", detail: "Counts by trade and sheet, with the assembly named." },
      { name: "Trade-specific estimation", detail: "One trade, with assumptions and exclusions stated." },
      { name: "Detailed cost estimation", detail: "Unit rates, allowances, and alternates on the takeoff." },
      { name: "Preliminary and conceptual budgeting", detail: "An early range, marked as conceptual." },
      { name: "Bid preparation and filing", detail: "The bid form, addenda log, and qualifications." },
      { name: "Bid evaluation and leveling", detail: "Competing bids on one tab, with scope gaps visible." },
      { name: "Tender management", detail: "Invites, questions, and returned bids on one scope." },
    ],
  },
  {
    slug: "bim",
    href: "/services#bim",
    title: "BIM",
    headline: "A coordinated model before the field finds the clash.",
    copy: "Architectural, structural, and MEPF models, clash detection, shop drawings, and BIM dimensions from 4D through 7D.",
    story: "Architecture, structure, and MEPF in one model, so clashes show up before install.",
    audience: "Teams coordinating architecture, structure, and MEPF.",
    image: "/services/service-bim.jpg",
    alt: "Steel and concrete building frame on a jobsite",
    focal: "68% 48%",
    secondary: {
      image: "/services/service-mep.jpg",
      alt: "MEP coordination in a building model",
      focal: "40% 50%",
    },
    inputs: ["CAD or native models", "Point cloud, if it is scan to BIM", "Specs and typical details", "BIM execution plan, if you have one"],
    process: [
      { title: "Build the model", detail: "Architecture, structure, and MEPF from CAD, a scan, or the set." },
      { title: "Clash and coordinate", detail: "Hard and clearance clashes the trades can close." },
      { title: "Issue for the field", detail: "Shop drawings, families, and 4D–7D from that model." },
    ],
    dimensions: [
      { id: "4D", label: "Schedule linked to model objects" },
      { id: "5D", label: "Quantities and cost on the same objects" },
      { id: "6D", label: "Energy and performance analysis" },
      { id: "7D", label: "As-built model for operations" },
    ],
    handoff: "A coordinated model, a clash report, shop drawings or families, and the 4D–7D views in the scope.",
    offerings: [
      { name: "3D architectural, structural, and MEPF modeling", detail: "One model, to the level of detail in the execution plan." },
      { name: "CAD to BIM and scan to BIM", detail: "CAD or a point cloud rebuilt as model objects." },
      { name: "Clash detection and coordination", detail: "Hard and clearance clashes, listed by trade." },
      { name: "Shop drawings and Revit family creation", detail: "Sheets and families cut from the coordinated objects." },
      { name: "4D scheduling and 5D quantities", detail: "Activities and quantities linked to model objects." },
      { name: "6D energy analysis and 7D as-built models", detail: "Performance checks, then an as-built for operations." },
      { name: "BIM execution plans, standards, training, and audits", detail: "Naming, LOD, and exchange rules—written, taught, or checked." },
    ],
  },
  {
    slug: "project-management",
    href: "/services#project-management",
    title: "Project management",
    headline: "Controls that follow the estimate into the build.",
    copy: "Pre-construction, scheduling, documents, cost and change management, and procurement tracking for the same project.",
    story: "Schedule, documents, cost, changes, and procurement stay on the awarded baseline.",
    audience: "Contractors and owners running the job they just quantified.",
    image: "/services/service-schedule.jpg",
    alt: "Site office with a schedule and a crane outside",
    focal: "78% 46%",
    secondary: {
      image: "/services/service-scan.jpg",
      alt: "Jobsite documentation and field coordination",
      focal: "55% 48%",
    },
    inputs: ["Awarded estimate and contract", "Drawings and addenda", "Owner or GC schedule constraints", "Vendor and procurement list, if known"],
    process: [
      { title: "Set the baseline", detail: "Schedule, budget, and document log from the bid." },
      { title: "Run the job", detail: "Updates, RFIs, changes, and procurement against it." },
      { title: "Close the record", detail: "Cost, changes, and as-built documents for the next phase." },
    ],
    handoff: "A baseline schedule and budget, a document and change log, and updates against that baseline.",
    offerings: [
      { name: "Pre-construction and bid management", detail: "Scope and packages handed from the awarded estimate." },
      { name: "Project controls and scheduling", detail: "A baseline schedule, updates, and the variance." },
      { name: "Document control and construction administration", detail: "Drawings, RFIs, submittals, and meeting notes." },
      { name: "Commercial, cost, and change management", detail: "Budget, commitments, and changes against the estimate." },
      { name: "Procurement and logistics tracking", detail: "Long-lead items and deliveries against the schedule." },
    ],
  },
] as const;

export const ENGAGEMENT_STEPS = [
  {
    title: "Send the set",
    detail: "Email drawings, specs, and a short scope to info@structguards.com. Do not upload plans on this site.",
  },
  {
    title: "Confirm coverage",
    detail: "We reply with trade coverage, what we will model or take off, and a timeline for that package.",
  },
  {
    title: "Produce the work",
    detail: "Takeoff, coordinated model, or controls—on the same sheets you already have.",
  },
  {
    title: "Review and issue",
    detail: "You get files you can check against the drawings, then we revise against your comments.",
  },
] as const;

export const PRIMARY_NAV = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/who-we-serve", label: "Who we serve" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
] as const;

export const BIM_DIMENSIONS_NOTE = "Optional. We build only the dimensions named in the scope.";

export const SERVICE_LEAVES = [
  {
    slug: "quantity-takeoff",
    parent: "estimation",
    title: "Quantity takeoff",
    offeringNames: ["Material and quantity takeoffs", "Trade-specific estimation", "Detailed cost estimation"],
    processTitles: ["Read the set", "Take off the work"],
    showAudience: false,
    showHandoff: false,
    showDimensions: false,
  },
  {
    slug: "bid-package",
    parent: "estimation",
    title: "Bid package",
    offeringNames: [
      "Trade-specific estimation",
      "Bid preparation and filing",
      "Bid evaluation and leveling",
      "Tender management",
    ],
    processTitles: ["Price and level"],
    showAudience: false,
    showHandoff: false,
    showDimensions: false,
  },
  {
    slug: "conceptual-budget",
    parent: "estimation",
    title: "Conceptual budget",
    offeringNames: ["Preliminary and conceptual budgeting"],
    processTitles: ["Price and level"],
    showAudience: true,
    showHandoff: false,
    showDimensions: false,
  },
  {
    slug: "clash-coordination",
    parent: "bim",
    title: "Clash coordination",
    offeringNames: ["Clash detection and coordination"],
    processTitles: ["Clash and coordinate"],
    showAudience: false,
    showHandoff: false,
    showDimensions: false,
  },
  {
    slug: "cad-scan-to-bim",
    parent: "bim",
    title: "CAD to BIM and scan to BIM",
    offeringNames: ["CAD to BIM and scan to BIM"],
    processTitles: ["Build the model"],
    showAudience: false,
    showHandoff: false,
    showDimensions: false,
  },
  {
    slug: "shop-drawings",
    parent: "bim",
    title: "Shop drawings",
    offeringNames: ["Shop drawings and Revit family creation"],
    processTitles: ["Issue for the field"],
    showAudience: false,
    showHandoff: false,
    showDimensions: false,
  },
  {
    slug: "bim-dimensions",
    parent: "bim",
    title: "BIM dimensions",
    offeringNames: ["4D scheduling and 5D quantities", "6D energy analysis and 7D as-built models"],
    processTitles: [],
    showAudience: false,
    showHandoff: false,
    showDimensions: true,
  },
  {
    slug: "project-controls",
    parent: "project-management",
    title: "Project controls",
    offeringNames: [
      "Pre-construction and bid management",
      "Project controls and scheduling",
      "Document control and construction administration",
      "Commercial, cost, and change management",
      "Procurement and logistics tracking",
    ],
    processTitles: ["Set the baseline", "Run the job", "Close the record"],
    showAudience: true,
    showHandoff: true,
    showDimensions: false,
  },
] as const;

function serviceBySlug(slug: (typeof SERVICES)[number]["slug"]) {
  const service = SERVICES.find((item) => item.slug === slug);
  if (!service) throw new Error(`Missing service: ${slug}`);
  return service;
}

export function resolveServiceLeaf(slug: string) {
  const leaf = SERVICE_LEAVES.find((item) => item.slug === slug);
  if (!leaf) return null;

  const parent = SERVICES.find((service) => service.slug === leaf.parent);
  if (!parent) throw new Error(`Missing parent "${leaf.parent}" for ${leaf.slug}`);

  const offerings = leaf.offeringNames.map((name) => {
    const offering = parent.offerings.find((item) => item.name === name);
    if (!offering) throw new Error(`Missing offering "${name}" on ${leaf.parent}`);
    return offering;
  });

  const process = leaf.processTitles.map((title) => {
    const step = parent.process.find((item) => item.title === title);
    if (!step) throw new Error(`Missing process "${title}" on ${leaf.parent}`);
    return step;
  });

  if (leaf.showDimensions && !("dimensions" in parent)) {
    throw new Error(`Missing dimensions on ${leaf.parent}`);
  }

  return {
    leaf,
    parent,
    offerings,
    process,
    dimensions: leaf.showDimensions && "dimensions" in parent ? parent.dimensions : null,
  };
}

const leafSlugs = SERVICE_LEAVES.map((leaf) => leaf.slug);
if (new Set(leafSlugs).size !== leafSlugs.length) throw new Error("Duplicate service leaf slug");

for (const leaf of SERVICE_LEAVES) {
  resolveServiceLeaf(leaf.slug);
}

const projectControls = SERVICE_LEAVES.find((leaf) => leaf.slug === "project-controls");
const projectManagement = serviceBySlug("project-management");
if (!projectControls) throw new Error("Missing project controls leaf");
if (projectControls.offeringNames.length !== projectManagement.offerings.length) {
  throw new Error("project-controls must list every project-management offering");
}
projectManagement.offerings.forEach((item, index) => {
  if (projectControls.offeringNames[index] !== item.name) {
    throw new Error(`project-controls offerings out of order at ${item.name}`);
  }
});
if (projectControls.processTitles.length !== projectManagement.process.length) {
  throw new Error("project-controls must list every project-management process step");
}
projectManagement.process.forEach((step, index) => {
  if (projectControls.processTitles[index] !== step.title) {
    throw new Error(`project-controls process out of order at ${step.title}`);
  }
});

const estimation = serviceBySlug("estimation");

export const AUDIENCES = [
  {
    slug: "general-contractors",
    title: "General contractors",
    body: [estimation.audience, projectManagement.audience],
    links: ["quantity-takeoff", "bid-package", "project-controls"],
  },
  {
    slug: "subcontractors",
    title: "Subcontractors",
    body: [estimation.audience],
    links: ["quantity-takeoff", "bid-package"],
  },
  {
    slug: "owners",
    title: "Owners",
    body: [estimation.audience, projectManagement.audience],
    links: ["conceptual-budget", "project-controls"],
  },
] as const;

for (const audience of AUDIENCES) {
  for (const slug of audience.links) {
    if (!SERVICE_LEAVES.some((leaf) => leaf.slug === slug)) {
      throw new Error(`AUDIENCES link missing leaf: ${slug}`);
    }
  }
}

export type ResolvedServiceLeaf = NonNullable<ReturnType<typeof resolveServiceLeaf>>;
