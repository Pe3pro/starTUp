"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { field, type FormState } from "@/lib/account";
import { requireStudent } from "@/lib/auth";
import { BAD_LINK, date, dateRange, explain, int, isLink } from "@/lib/forms";
import { JOB_CATEGORIES, PROJECT_CATEGORIES } from "@/lib/options";

export async function createProject(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireStudent();
  const title = field(form, "title");
  const details = field(form, "details");
  const category = field(form, "category");
  const range = dateRange(form, "starts_on", "ends_on");
  if (!title) return { error: "ใส่ชื่อโปรเจกต์" };
  if (!details) return { error: "เล่าว่าอยากทำอะไร" };
  if (!PROJECT_CATEGORIES.includes(category)) return { error: "เลือกหมวด" };
  if (typeof range === "string") return { error: range };
  const { data, error } = await supabase.from("projects").insert({ title, details, category, ...range }).select("id").single();
  if (error) return { error: explain(error) };
  redirect(`/projects/${data.id}`);
}

export async function addOpening(projectId: string, _: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireStudent();
  const role = field(form, "role");
  const headcount = int(form, "headcount", 1, 50);
  if (!role) return { error: "ใส่ชื่อตำแหน่ง" };
  if (!headcount) return { error: "จำนวนคนต้องเป็น 1 ถึง 50" };
  const { error } = await supabase.from("openings").insert({ project_id: projectId, role, headcount, details: field(form, "details") });
  if (error) return { error: explain(error) };
  revalidatePath(`/projects/${projectId}`);
  return { ok: `เพิ่มตำแหน่ง${role}แล้ว` };
}

export async function createJob(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireStudent();
  const role = field(form, "role");
  const details = field(form, "details");
  const category = field(form, "category");
  const place = field(form, "place");
  const headcount = int(form, "headcount", 1, 50);
  const work_on = date(form, "work_on");
  const paid = field(form, "paid");
  const pay = paid === "no" ? 0 : int(form, "pay", 1, 1_000_000);
  if (!role) return { error: "ใส่ชื่องาน" };
  if (!details) return { error: "บอกรายละเอียดงาน" };
  if (!JOB_CATEGORIES.includes(category)) return { error: "เลือกประเภทงาน" };
  if (!headcount) return { error: "จำนวนคนต้องเป็น 1 ถึง 50" };
  if (!work_on) return { error: "เลือกวันทำงาน" };
  if (!place) return { error: "ใส่สถานที่" };
  if (paid !== "yes" && paid !== "no") return { error: "เลือกว่ามีค่าจ้างไหม" };
  if (pay === null) return { error: "ใส่ค่าจ้างต่อคนเป็นตัวเลขมากกว่า 0" };
  const { data, error } = await supabase.from("openings").insert({ role, details, category, place, headcount, work_on, pay }).select("id").single();
  if (error) return { error: explain(error) };
  redirect(`/jobs/${data.id}`);
}

export async function apply(openingId: string, _: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireStudent();
  const message = field(form, "message");
  const portfolio_url = field(form, "portfolio_url");
  if (!message) return { error: "เขียนแนะนำตัวสั้นๆ" };
  if (!isLink(portfolio_url)) return { error: BAD_LINK };
  const { error } = await supabase.from("applications").insert({ opening_id: openingId, message, portfolio_url });
  if (error) return { error: explain(error) };
  revalidatePath("/", "layout");
  return { ok: "ส่งแล้ว" };
}

export async function setApplication(id: string, status: "accepted" | "rejected" | "withdrawn"): Promise<FormState> {
  const { supabase } = await requireStudent();
  const { error } = await supabase.rpc("set_application_status", { p_id: id, p_status: status });
  revalidatePath("/", "layout");
  return error ? { error: explain(error) } : {};
}

export async function setClosed(table: "projects" | "openings", id: string, closed: boolean): Promise<FormState> {
  const { supabase } = await requireStudent();
  if (table !== "projects" && table !== "openings") return { error: "ทำรายการนี้ไม่ได้" };
  const { error } = await supabase.from(table).update({ closed: closed === true }).eq("id", id).select("id").single();
  revalidatePath("/", "layout");
  return error ? { error: explain(error) } : {};
}
