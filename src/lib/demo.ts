// Sample dashboard data used only while Supabase is not connected. Every screen that shows it says "Sample data".
import type { Inquiry, InvoiceRecord } from "./db";

const day = (offset: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(hour, 12, 0, 0);
  return d.toISOString();
};
const date = (offset: number) => day(offset).slice(0, 10);

export const DEMO_INQUIRIES: Inquiry[] = [
  { id: "d1", name: "Rina Hartono", email: "rina@kopisenja.id", company: "Kopi Senja", service: "Web Development", budget: "Rp 1–2,5 Jt",
    message: "We are opening a second coffee shop and need a simple site with our menu, both locations and a way to book the upstairs room for events.",
    is_read: false, stage: "brief", created_at: day(0, 14) },
  { id: "d2", name: "Dimas", email: "dimas@laundrykilat.id", company: "Laundry Kilat", service: "Web Development", budget: "Rp 3,5–7 Jt",
    message: "Customers should be able to order pickup online and track their laundry. We have three outlets.", is_read: false, stage: "brief", created_at: day(-2, 9) },
  { id: "d3", name: "Studio Arka", email: "hello@studioarka.id", company: "", service: "AR/XR", budget: "Prefer not to say",
    message: "Exploring an AR preview for interior furniture. Can we talk about what is possible?", is_read: false, stage: "brief", created_at: day(-1, 16) },
  { id: "d4", name: "Bayu", email: "bayu@kainlestari.id", company: "Toko Kain Lestari", service: "Web Development", budget: "Rp 3,5–7 Jt",
    message: "Online catalogue for our fabric shop with WhatsApp ordering.", is_read: true, stage: "design", created_at: day(-17, 11) },
];

export const DEMO_INVOICES: InvoiceRecord[] = [
  { id: "v1", number: "INV-202611-014", client: "LaCroi Dept.", inquiry_id: null, total: 2400000, status: "UNPAID",
    issued_date: date(-1), due_date: date(4), paid_at: null, data: null, created_at: day(-1) },
  { id: "v2", number: "INV-202611-011", client: "Event Kampus", inquiry_id: null, total: 1800000, status: "UNPAID",
    issued_date: date(-14), due_date: date(-8), paid_at: null, data: null, created_at: day(-14) },
  { id: "v3", number: "INV-202611-010", client: "Toko Kain Lestari", inquiry_id: "d4", total: 2000000, status: "PAID",
    issued_date: date(-15), due_date: date(-7), paid_at: day(-7), data: null, created_at: day(-15) },
];
