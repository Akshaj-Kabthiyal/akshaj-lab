// Content for /about. Edit here; the components just render it.
// Rules: title and dates only for jobs. No customers, metrics or product details.

export type TimelineEntry = {
  title: string;
  org: string;
  start: string;
  end: string;
  kind: "work" | "education";
};

export type Interest = {
  name: string;
  /** Set only for experiments that already have a route. */
  href?: string;
  /** TODO: replace with a personal line in Akshaj's own words. */
  line: string;
};

export const profile = {
  name: "Akshaj Kabthiyal",
  location: "Bengaluru, India",
  bio: "Senior Data Scientist who leads a small team on anomaly detection, forecasting and LLM-based systems.",
};

// Newest first.
export const timeline: TimelineEntry[] = [
  { title: "Senior Data Scientist", org: "FinOpsly", start: "Nov 2025", end: "Present", kind: "work" },
  { title: "Data Scientist", org: "FinOpsly", start: "Feb 2025", end: "Nov 2025", kind: "work" },
  { title: "Data Science Intern", org: "FinOpsly", start: "Jun 2024", end: "Dec 2024", kind: "work" },
  { title: "MS Business Analytics", org: "Clark University, USA", start: "Aug 2023", end: "Dec 2024", kind: "education" },
  { title: "Business Analyst", org: "Evolve Consultants", start: "Jun 2022", end: "Jul 2023", kind: "work" },
  { title: "B.Tech Computer Science", org: "Delhi Technological University", start: "2018", end: "2022", kind: "education" },
];

const TODO_LINE = "TODO: one line on the idea, in Akshaj's own words.";

export const interests: Interest[] = [
  { name: "Bengaluru fog-of-war map", href: "/fog", line: TODO_LINE },
  { name: "Neighbourhood ratings", line: TODO_LINE },
  { name: "City radius", line: TODO_LINE },
  { name: "Moving economics", line: TODO_LINE },
  { name: "Recipe combiner", href: "/craft", line: TODO_LINE },
];

export const contact = {
  linkedin: "https://www.linkedin.com/in/akshaj-kabthiyal/",
  // Email is split so it never appears as plain text or a mailto: in the HTML.
  // It is assembled in the browser only when the visitor clicks "Show email".
  emailUser: "akshajkabthiyal0910",
  emailDomain: "gmail.com",
};