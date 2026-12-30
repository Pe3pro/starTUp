import { today } from "./format";
import type { createClient } from "./supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;
type Owner = { display_name: string };
/** รูปและ tag ของโพสต์ */
type Extra = { photo_path: string; looking_for?: string[] };
export type ProjectRow = Extra & { id: string; created_at: string; title: string; category: string; starts_on: string; ends_on: string; owner: Owner; openings: { role: string; headcount: number; accepted_count: number; closed: boolean }[] };
export type JobRow = Extra & { id: string; created_at: string; role: string; category: string; headcount: number; accepted_count: number; pay: number; work_on: string; place: string; owner: Owner };
export type RequestRow = Extra & { id: string; created_at: string; title: string; category: string; quantity: number; starts_on: string; ends_on: string; budget: number; owner: Owner; project: { title: string; closed: boolean } | null };

const newest = { ascending: false };

// โพสต์ที่ยังเปิดรับและยังไม่เลยวัน ใหม่สุดก่อน
export const openProjects = (supabase: Client) =>
  supabase.from("projects").select("id, created_at, title, category, starts_on, ends_on, photo_path, looking_for, owner:profiles!owner_id(display_name), openings(role, headcount, accepted_count, closed)").eq("closed", false).gte("ends_on", today()).order("created_at", newest);
export const openJobs = (supabase: Client) =>
  supabase.from("openings").select("id, created_at, role, category, headcount, accepted_count, pay, work_on, place, photo_path, looking_for, owner:profiles!owner_id(display_name)").is("project_id", null).eq("closed", false).gte("work_on", today()).order("created_at", newest);
export const openRequests = (supabase: Client) =>
  supabase.from("gear_requests").select("id, created_at, title, category, quantity, starts_on, ends_on, budget, photo_path, owner:profiles!owner_id(display_name), project:projects(title, closed)").eq("status", "open").gte("starts_on", today()).order("created_at", newest);

export const stillNeeds = (p: ProjectRow) => p.openings.filter((o) => !o.closed && o.accepted_count < o.headcount);
export const hasRoom = (j: JobRow) => j.accepted_count < j.headcount;
export const stillWanted = (r: RequestRow) => !r.project?.closed;
