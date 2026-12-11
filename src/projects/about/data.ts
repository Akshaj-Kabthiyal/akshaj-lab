// Content for /about. Edit here; the components just render it.
// Rules: title and dates only for jobs. No customers, metrics or product details.

export type TimelineEntry = {
  title: string;
  org: string;
  /** Display label for the date range. */
  range: string;
  /** Year + month (1-12) used only to draw the date ruler. */
  from: [number, number];
  /** null means present. */
  to: [number, number] | null;
  kind: "work" | "education";
  /**
   * Extra lines shown when the entry is selected. Only generic, public facts.
   * No employer customers, internal data, metrics or product details.
   */
  details?: string[];
};

export type Interest = {
  name: string;
  /** Set only for experiments that already have a route. */
  href?: string;
  /**
   * One line on the idea, in Akshaj's own words.
   * TODO: Akshaj to supply. Left unset so no unapproved copy is shown.
   * (Draft wording from the mockup, not yet approved: fog "Explore the city to
   * uncover it."; ratings "Rate the parts of the city you know."; radius "See
   * what sits within reach of any point."; moving "The real cost of a move,
   * worked out."; recipe "Combine ingredients and see what they make.")
   */
  line?: string;
  /** Plain status so unfinished ideas read as intentional. */
  status: "Coming soon" | "Idea";
};

export const profile = {
  name: "Akshaj Kabthiyal",
  location: "Bengaluru, India",
  bio: "Senior Data Scientist who leads a small team on anomaly detection, forecasting and LLM-based systems.",
};

/** Where the date ruler ends (year, month). Fixed because pages are prerendered; bump when updating the timeline. */
export const RULER_END: [number, number] = [2026, 12];

// Newest first.
export const timeline: TimelineEntry[] = [
  { title: "Senior Data Scientist", org: "FinOpsly", range: "Nov 2025 – now", from: [2025, 11], to: null, kind: "work", details: ["Leads a small team.", "Anomaly detection, forecasting and LLM-based systems."] },
  { title: "Data Scientist", org: "FinOpsly", range: "Feb – Nov 2025", from: [2025, 2], to: [2025, 11], kind: "work" },
  { title: "Data Science Intern", org: "FinOpsly", range: "Jun – Dec 2024", from: [2024, 6], to: [2024, 12], kind: "work" },
  { title: "MS Business Analytics", org: "Clark University, USA", range: "Aug 2023 – Dec 2024", from: [2023, 8], to: [2024, 12], kind: "education", details: ["Graduate Teaching Assistant, Aug – Dec 2024.", "Presented research at the NEDSI 2024 and DSI 2024 conferences.", "Finalist, Clark University Analytics Competition."] },
  { title: "Business Analyst", org: "Evolve Consultants", range: "Jun 2022 – Jul 2023", from: [2022, 6], to: [2023, 7], kind: "work" },
  { title: "B.Tech Computer Science", org: "Delhi Technological University", range: "2018 – 2022", from: [2018, 8], to: [2022, 6], kind: "education", details: ["Published research: Stock Prediction using Gaussian Process Regression, IEEE (2022)."] },
];

export const interests: Interest[] = [
  { name: "Bengaluru fog-of-war map", href: "/fog", status: "Coming soon" },
  { name: "Neighbourhood ratings", status: "Idea" },
  { name: "City radius", status: "Idea" },
  { name: "Moving economics", status: "Idea" },
  { name: "Recipe combiner", href: "/craft", status: "Coming soon" },
];

export const contact = {
  linkedin: "https://www.linkedin.com/in/akshaj-kabthiyal/",
  // Email is split so it never appears as plain text or a mailto: in the HTML.
  // It is assembled in the browser only when the visitor clicks "Show email".
  emailUser: "akshajkabthiyal0910",
  emailDomain: "gmail.com",
};