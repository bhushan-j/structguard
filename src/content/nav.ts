export const CONTACT = {
  email: "info@structguards.com",
  phone: "+1 (314) 479-3530",
  phoneHref: "tel:+13144793530",
} as const;

export const OFFICES = [
  {
    country: "India",
    city: "Pune",
    lines: [
      "418 Platinum 9, Pashan-Sus Road, Behind Audi Showroom",
      "Baner, Pune, MH 411045",
      "India",
    ],
    query: "418 Platinum 9, Pashan-Sus Road, Baner, Pune, Maharashtra 411045, India",
  },
  {
    country: "United States of America",
    city: "Blue Bell, PA",
    lines: ["2607 Buckeye Circle", "Blue Bell, PA 19422", "United States of America"],
    query: "2607 Buckeye Circle, Blue Bell, PA 19422",
  },
].map((office) => ({
  ...office,
  map: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.query)}`,
  embed: `https://maps.google.com/maps?q=${encodeURIComponent(office.query)}&z=15&output=embed`,
}));

export const EMAIL_CHECKLIST = [
  "Drawing set (PDF, CAD, native model, or point cloud for scan to BIM)",
  "Specifications, addenda, and BIM execution plan if available",
  "Trade or package scope and target deliverables",
  "Bid due date or schedule milestone, if there is one",
] as const;

export const SERVICES = [
  {
    slug: "estimation",
    href: "/services#estimation",
    title: "Estimation",
    headline: "Quantities and costs before you bid.",
    story: "Quantities stay tied to the sheets, specs, and addenda you will bid.",
    audience: "General contractors, subcontractors, and owners preparing a bid or an early budget.",
    offerings: [
      {
        name: "Material and quantity takeoffs",
        detail: "Counts and measurements by trade and sheet, with each assembly named for easy verification.",
      },
      {
        name: "Trade-specific estimation",
        detail: "Packages scoped to a single trade, with labor, material, and equipment assumptions and exclusions stated.",
      },
      {
        name: "Detailed cost estimation",
        detail: "Unit rates applied to the takeoff, with allowances and alternates broken out clearly.",
      },
      {
        name: "Preliminary and conceptual budgeting",
        detail: "Early cost ranges from incomplete or schematic sets, clearly marked as conceptual.",
      },
      {
        name: "Bid preparation and filing",
        detail: "Bid forms compiled from the estimate with addenda logs, qualifications, and due dates attached.",
      },
      {
        name: "Bid evaluation and leveling",
        detail: "Competing bids aligned on one comparison tab so scope gaps show up alongside price.",
      },
      {
        name: "Tender management",
        detail: "Bidder invites, scope questions, and returned proposals tracked against one baseline scope.",
      },
    ],
  },
  {
    slug: "bim",
    href: "/services#bim",
    title: "BIM",
    headline: "A coordinated model before the field finds the clash.",
    story:
      "Architectural, structural, and MEPF (Mechanical, Electrical, Plumbing, and Fire) models in one file so conflicts show up before install.",
    audience: "Contractors, trades, and owners coordinating architecture, structure, and MEPF before install.",
    offerings: [
      {
        name: "3D architectural, structural, and MEPF modeling",
        detail: "Integrated models across architecture, structure, and building systems built to your execution plan.",
      },
      {
        name: "CAD to BIM and scan to BIM",
        detail: "2D AutoCAD drawings, PDFs, or 3D laser scan point clouds rebuilt as accurate 3D and as-built models.",
      },
      {
        name: "Clash detection and coordination",
        detail: "Hard and clearance conflicts between trades identified and tracked so teams can resolve them before field work.",
      },
      {
        name: "Shop drawings and Revit family creation",
        detail: "Construction-ready shop drawings for contractors and fabricators, plus custom Revit families for manufacturers.",
      },
      {
        name: "4D scheduling and 5D quantities",
        detail: "4D phasing linked to project timelines and 5D automated material quantities (BOQ) and cost estimates.",
      },
      {
        name: "6D energy analysis and 7D as-built models",
        detail: "6D energy and daylight analysis for green building compliance and 7D as-built data models for facility maintenance.",
      },
      {
        name: "BIM execution plans, standards, training, and audits",
        detail: "BEP authoring, modeling standards, team training, and quality audits on existing models.",
      },
    ],
  },
  {
    slug: "project-management",
    href: "/services#project-management",
    title: "Project management",
    headline: "Controls that follow the estimate into the build.",
    story: "Schedule, documents, cost, changes, and procurement stay tied to the awarded baseline.",
    audience: "Contractors and owners tracking schedule, cost, and documents from pre-construction through build.",
    offerings: [
      {
        name: "Pre-construction and bid management",
        detail: "Scope packages and a clean handoff from the awarded estimate into contract execution.",
      },
      {
        name: "Project controls and scheduling",
        detail: "Baseline schedules, routine updates, look-aheads, and clear variance reporting.",
      },
      {
        name: "Document control and construction administration",
        detail: "Current drawings, RFIs, submittals, and meeting logs kept organized on one record.",
      },
      {
        name: "Commercial, cost, and change management",
        detail: "Budgets, commitments, and change orders tracked against the original estimate.",
      },
      {
        name: "Procurement and logistics tracking",
        detail: "Long-lead packages and deliveries monitored against the schedule to surface delays early.",
      },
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
    detail: "Takeoff, coordinated model, or controls—built directly from the sheets you already have.",
  },
  {
    title: "Review and issue",
    detail: "You get files you can check against the drawings, and we revise against your comments.",
  },
] as const;

export const PRIMARY_NAV = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/who-we-serve", label: "Who we serve" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
] as const;

export const SERVICE_LEAVES = [
  {
    slug: "quantity-takeoff",
    parent: "estimation",
    title: "Quantity takeoff",
    summary:
      "Line-by-line material counts and measurements tied to drawing sheets, specifications, and addenda so every quantity can be audited before pricing.",
    audience: "General contractors and trade subcontractors needing verifiable counts from bid documents.",
    offeringNames: ["Material and quantity takeoffs", "Trade-specific estimation", "Detailed cost estimation"],
  },
  {
    slug: "bid-package",
    parent: "estimation",
    title: "Bid package",
    summary:
      "Complete trade pricing, bid form preparation, and side-by-side bid leveling so scope gaps and exclusions are caught before award.",
    audience: "General contractors assembling full bids and subcontractors submitting competitive trade packages.",
    offeringNames: [
      "Trade-specific estimation",
      "Bid preparation and filing",
      "Bid evaluation and leveling",
      "Tender management",
    ],
  },
  {
    slug: "conceptual-budget",
    parent: "estimation",
    title: "Conceptual budget",
    summary:
      "Early-stage cost ranges built from preliminary or schematic drawings to support feasibility and budgeting before full bid sets exist.",
    audience: "Owners and general contractors establishing early cost baselines prior to detailed design.",
    offeringNames: ["Preliminary and conceptual budgeting"],
  },
  {
    slug: "clash-coordination",
    parent: "bim",
    title: "Clash coordination",
    summary:
      "Multi-discipline 3D coordination across architecture, structure, and MEPF to catch hard and clearance conflicts—such as pipes intersecting beams—before field installation.",
    audience: "General contractors and MEPF trade teams coordinating tight corridors, shafts, and ceiling spaces.",
    offeringNames: ["3D architectural, structural, and MEPF modeling", "Clash detection and coordination"],
  },
  {
    slug: "cad-scan-to-bim",
    parent: "bim",
    title: "CAD to BIM and scan to BIM",
    summary:
      "Converting 2D AutoCAD drawings and PDFs into 3D BIM models, or rebuilding 3D laser scan point cloud data into accurate as-built models for renovations.",
    audience: "Owners, renovation contractors, and teams transitioning legacy 2D drawings or laser scans into BIM.",
    offeringNames: ["CAD to BIM and scan to BIM", "3D architectural, structural, and MEPF modeling"],
  },
  {
    slug: "shop-drawings",
    parent: "bim",
    title: "Shop drawings",
    summary:
      "Detailed, construction-ready shop drawings extracted from the coordinated model for field crews and fabricators, alongside custom Revit families for manufacturers.",
    audience: "Trade contractors, fabricators, and building product manufacturers.",
    offeringNames: ["Shop drawings and Revit family creation"],
  },
  {
    slug: "bim-dimensions",
    parent: "bim",
    title: "BIM dimensions",
    summary:
      "Extending the coordinated 3D model into 4D construction phasing, 5D quantity and BOQ extraction, 6D energy and daylight analysis, and 7D as-built facility data.",
    audience: "Owners and contractors using model geometry for scheduling, cost control, sustainability checks, and operations.",
    offeringNames: [
      "4D scheduling and 5D quantities",
      "6D energy analysis and 7D as-built models",
      "BIM execution plans, standards, training, and audits",
    ],
  },
  {
    slug: "project-controls",
    parent: "project-management",
    title: "Project controls",
    summary:
      "Pre-construction handoff, baseline scheduling, document administration, cost and change tracking, and procurement logistics kept on one consistent project baseline.",
    audience: "General contractors and owners managing schedule, budget, and change control through construction.",
    offeringNames: [
      "Pre-construction and bid management",
      "Project controls and scheduling",
      "Document control and construction administration",
      "Commercial, cost, and change management",
      "Procurement and logistics tracking",
    ],
  },
] as const;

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

  return {
    leaf,
    parent,
    offerings,
  };
}

export const AUDIENCES = [
  {
    slug: "general-contractors",
    title: "General contractors",
    summary: "Bid-ready takeoffs, trade leveling, clash-free BIM, and project controls from award through build.",
    body: [
      "We support estimating and project teams from tender through construction—building verifiable quantity takeoffs, leveling subcontractor bids, and coordinating architecture, structure, and MEPF before field mobilization.",
      "Once awarded, schedule, document control, cost tracking, and procurement stay linked to the same baseline numbers you bid.",
    ],
    links: ["quantity-takeoff", "bid-package", "clash-coordination", "project-controls"],
  },
  {
    slug: "subcontractors",
    title: "Subcontractors",
    summary: "Trade-specific takeoffs, clear package estimates, clash resolution, and fabrication-ready shop drawings.",
    body: [
      "We scope takeoffs and estimates to your specific trade, with counts tied directly to drawing sheets and assumptions and exclusions stated clearly so you can bid with confidence.",
      "For active jobs, we coordinate MEPF and structural models to clear clashes early and produce construction-ready shop drawings directly from the coordinated geometry.",
    ],
    links: ["quantity-takeoff", "bid-package", "clash-coordination", "shop-drawings"],
  },
  {
    slug: "owners",
    title: "Owners",
    summary: "Early conceptual budgets, renovation scan-to-BIM, 4D–7D model data, and independent cost and schedule controls.",
    body: [
      "We help owners test budgets early with conceptual estimates, compare bids on equal scope, and maintain clear visibility into schedule, change orders, and commercial performance during delivery.",
      "For renovations and long-term operations, we convert 2D sets or laser scans into as-built 3D models and extend BIM data into 4D–7D scheduling, BOQ, sustainability, and facility management.",
    ],
    links: ["conceptual-budget", "cad-scan-to-bim", "bim-dimensions", "project-controls"],
  },
] as const;

export type ResolvedServiceLeaf = NonNullable<ReturnType<typeof resolveServiceLeaf>>;
