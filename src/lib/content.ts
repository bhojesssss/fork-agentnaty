// Site copy and the fallback data shown when Supabase is not connected.
// Copy follows the FigCraft homepage comp (natynext-home.figcraft, page "Homepage").

export const CONTACT_EMAIL = "nusantaratechnology@natynext.com";
export const INSTAGRAM = "https://www.instagram.com/nusantaratech.house/";
export const LINKEDIN = "https://www.linkedin.com/in/nusantara-technology-227b62416/";

export const STEPS = [
  { title: "Send the form", body: "What you need, your budget range and any deadline." },
  { title: "Agree the scope", body: "Pages, features and a fixed quote, settled before work starts." },
  { title: "Approve the design", body: "You see every page in Figma and ask for changes. Nothing is coded until you say yes." },
  { title: "We build it", body: "The people who designed it write the code." },
  { title: "Launch", body: "Live on your domain, with paid maintenance available after." },
];

export type Plan = { id: string; name: string; for: string; price: string; includes: string[] };
export const PLANS: Plan[] = [
  { id: "basic", name: "Basic Website", for: "Landing pages and company profiles", price: "Rp 1–2,5 Jt",
    includes: ["1 to 4 static pages", "Fully responsive", "Basic SEO setup", "Contact form"] },
  { id: "interactive", name: "Interactive User Website", for: "Dynamic sites built around your users", price: "Rp 3,5–7 Jt",
    includes: ["User accounts and login", "CMS or dashboard", "Database integration", "Motion and micro-interactions"] },
  // open decision: fixed Rp 10 Jt or "from" (PRODUCT.md)
  { id: "scale", name: "Big Users Website", for: "Engineered to scale for high traffic", price: "Rp 10 Jt",
    includes: ["Scalable architecture", "Roles and permissions", "Payment and API integrations", "Performance tuning"] },
  { id: "custom", name: "Custom", for: "Tailored to your exact scope", price: "Rp 3–20 Jt",
    includes: ["Scope on request", "AR/XR, machine learning or mobile", "Full-stack product builds", "Dedicated support"] },
];

export const FAQ: { q: string; a: string; toSupply?: string }[] = [
  { q: "Do you work with clients outside Indonesia?", a: "Yes. We work remotely and can quote in USD instead of IDR." },
  { q: "Do I see the design before you build it?", a: "Yes. You see every page in Figma and ask for changes. We only start coding once you approve the design." },
  { q: "How is the final price decided?", a: "The ranges above are starting points. We agree the pages and features with you, then send a fixed quote before any work starts." },
  { q: "What happens after launch?", a: "We offer paid maintenance once your site is live.", toSupply: "Package scope, duration and price to supply" },
  { q: "Who will I actually talk to?", a: "The people building your project. Whoever designs or codes your site is on your calls, with no account manager in between." },
];

export const SERVICES = ["Web Development", "Company profile", "Web app or dashboard", "AR/XR", "Machine learning", "Mobile", "Not sure yet"];
export const BUDGETS = ["Rp 1–2,5 Jt", "Rp 3,5–7 Jt", "Rp 10 Jt+", "Rp 3–20 Jt (custom)", "Prefer not to say"];

export type Project = {
  id: string;
  name: string;
  type: string; // what it is: company profile, web app...
  status: string; // its real nature: client project, competition build... empty = to confirm
  description: string;
  stack: string[];
  year: string;
  link: string | null;
  preview_url: string | null;
  members: number[];
  sort_order: number;
  overview?: string;
  challenge?: string;
  solution?: string;
  role?: string;
};

export type Member = {
  id: number;
  name: string;
  short_name: string;
  role: string;
  bio: string;
  tags: string[];
  github: string;
  linkedin: string;
  cv: string | null;
  portfolio: string | null;
  photo_url: string | null;
};

export const FALLBACK_PROJECTS: Project[] = [
  { id: "garasi-produksi", name: "Garasi Produksi", type: "Company profile", status: "Client project, company profile", year: "2026",
    description: "Company profile for a creative production house: their services, portfolio and brand identity, responsive from phone to desktop.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"], link: null, preview_url: "/projects/garasi-produksi.webp", members: [], sort_order: 1 },
  { id: "cuacane", name: "Cuacane", type: "Web app", status: "", year: "2026",
    description: "Weather forecasting platform.", stack: [], link: null, preview_url: "/projects/cuacane.webp", members: [], sort_order: 2 },
  { id: "restmaterial", name: "Restmaterial", type: "Marketplace", status: "Competition build, I/O Festival 2026", year: "2026",
    description: "Marketplace for surplus construction materials, with CO2 tracking.", stack: [], link: null,
    preview_url: "/projects/restmaterial.webp", members: [], sort_order: 3 },
  { id: "nexusflow", name: "NexusFlow", type: "Dashboard", status: "", year: "",
    description: "SaaS dashboard.", stack: [], link: null, preview_url: "/projects/nexusflow.webp", members: [], sort_order: 4 },
  { id: "cbcr-generator", name: "CbCR Generator", type: "", status: "", year: "",
    description: "", stack: [], link: null, preview_url: "/projects/cbcr-generator.webp", members: [], sort_order: 5 },
  { id: "flood-app", name: "Flood App", type: "", status: "", year: "",
    description: "", stack: [], link: null, preview_url: "/projects/flood-app.webp", members: [], sort_order: 6 },
];

const m = (id: number, name: string, short_name: string, role: string): Member => ({
  id, name, short_name, role, bio: "", tags: [], github: "", linkedin: "", cv: null, portfolio: null, photo_url: null,
});
export const FALLBACK_MEMBERS: Member[] = [
  m(1, "Gede Bhoja Naradhipa", "Gede", "UI/UX, frontend, AR/XR"),
  m(2, "Wahyu A Barmawi", "Wahyu", "Backend, databases"),
  m(3, "Muhammad Mikail", "Mikail", "Machine learning, backend"),
  m(4, "Jeff Adriel Ernesto Panjaitan", "Jeff", "UI/UX, frontend, marketing"),
  m(5, "Austin Yang", "Austin", "Fullstack development"),
  m(6, "Justine Carneggie", "Justine", "Sales, AI engineering"),
];

export const initials = (name: string) =>
  name.split(/\s+/).filter((w) => w.replace(/\W/g, "").length > 1).map((w) => w[0]).slice(0, 2).join("").toUpperCase(); // skips "A" in "Wahyu A Barmawi"

/** The meta line under a project: its real nature, then its stack. */
export const projectMeta = (p: Project) =>
  [p.status || [p.type, "project type to confirm"].filter(Boolean).join(" · "), p.stack.join(", ")]
    .filter(Boolean).join(" · ");
