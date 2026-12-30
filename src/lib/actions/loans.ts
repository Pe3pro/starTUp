"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { field, type FormState } from "@/lib/account";
import { requireStudent } from "@/lib/auth";
import { date, dateRange, explain, int } from "@/lib/forms";
import { isUuid } from "@/lib/format";
import { GEAR_CATEGORIES } from "@/lib/options";
import { dropPhoto, optionalPhoto, uploadPhoto } from "@/lib/photos";

const MAX = 1_000_000;

export async function createRequest(projectId: string | null, _: FormState, form: FormData): Promise<FormState> {
  const { user, supabase } = await requireStudent();
  const title = field(form, "title");
  const category = field(form, "category");
  const quantity = int(form, "quantity", 1, 100);
  const budget = int(form, "budget", 0, MAX);
  const range = dateRange(form, "starts_on", "ends_on");
  if (!title) return { error: "ใส่ชื่อของที่อยากยืม" };
  if (!GEAR_CATEGORIES.includes(category)) return { error: "เลือกหมวด" };
  if (!quantity) return { error: "จำนวนต้องเป็น 1 ถึง 100" };
  if (typeof range === "string") return { error: range };
  if (budget === null) return { error: "ใส่งบเป็นตัวเลข ถ้าขอยืมฟรีใส่ 0" };
  const photo = await optionalPhoto(supabase, user.id, form.get("photo"));
  if ("error" in photo) return photo;
  const { data, error } = await supabase
    .from("gear_requests")
    .insert({ project_id: projectId, title, category, quantity, budget, details: field(form, "details"), ...range, photo_path: photo.path })
    .select("id")
    .single();
  if (error) {
    await dropPhoto(supabase, photo.path);
    return { error: explain(error) };
  }
  redirect(`/borrow/${data.id}`);
}

export async function setRequestStatus(id: string, status: "open" | "closed"): Promise<FormState> {
  const { supabase } = await requireStudent();
  const { error } = await supabase.from("gear_requests").update({ status }).eq("id", id).select("id").single();
  revalidatePath("/", "layout");
  return error ? { error: explain(error) } : {};
}

export async function makeOffer(requestId: string, _: FormState, form: FormData): Promise<FormState> {
  const { user, supabase } = await requireStudent();
  const fee = int(form, "fee", 0, MAX);
  const late_fee = int(form, "late_fee", 0, MAX);
  const meet_place = field(form, "meet_place");
  let item_id = field(form, "item_id");
  const isNew = !isUuid(item_id);
  const name = field(form, "name");
  const condition = field(form, "condition");
  const value = int(form, "value", 1, 10_000_000);
  if (isNew && !name) return { error: "ใส่ชื่อของ" };
  if (isNew && !condition) return { error: "บอกสภาพของ" };
  if (isNew && !value) return { error: "ใส่มูลค่าของเป็นตัวเลขมากกว่า 0" };
  if (fee === null) return { error: "ใส่ค่ายืมเป็นตัวเลข ถ้าให้ยืมฟรีใส่ 0" };
  if (late_fee === null) return { error: "ใส่ค่าปรับต่อวันเป็นตัวเลข ถ้าไม่คิดใส่ 0" };
  if (!meet_place) return { error: "ใส่จุดนัดรับ" };

  if (isNew) {
    const photo = await uploadPhoto(supabase, user.id, form.get("photo"));
    if ("error" in photo) return photo;
    const item = await supabase.from("items").insert({ name, condition, value, photo_path: photo.path }).select("id").single();
    if (item.error) return { error: explain(item.error) };
    item_id = item.data.id;
  }
  const { error } = await supabase.from("offers").insert({ request_id: requestId, item_id, fee, late_fee, meet_place });
  if (error) return { error: explain(error) };
  revalidatePath("/", "layout");
  return { ok: "ส่งข้อเสนอแล้ว" };
}

export async function withdrawOffer(id: string): Promise<FormState> {
  const { supabase } = await requireStudent();
  const { error } = await supabase.from("offers").update({ status: "withdrawn" }).eq("id", id).select("id").single();
  revalidatePath("/", "layout");
  return error ? { error: explain(error) } : {};
}

export async function chooseOffer(id: string): Promise<FormState> {
  const { supabase } = await requireStudent();
  const { data, error } = await supabase.rpc("choose_offer", { p_offer: id });
  if (error) return { error: explain(error) };
  redirect(`/loans/${data}`);
}

const STEPS = ["confirm_loan", "cancel_loan", "confirm_pickup", "confirm_fee_paid", "mark_returned", "report_lost", "confirm_penalty_paid"] as const;

export async function loanStep(id: string, step: (typeof STEPS)[number]): Promise<FormState> {
  const { supabase } = await requireStudent();
  if (!STEPS.includes(step)) return { error: "ทำรายการนี้ไม่ได้" };
  const { error } = await supabase.rpc(step, { p_loan: id });
  revalidatePath("/", "layout");
  return error ? { error: explain(error) } : {};
}

export async function addLoanPhoto(id: string, _: FormState, form: FormData): Promise<FormState> {
  const { user, supabase } = await requireStudent();
  const photo = await uploadPhoto(supabase, user.id, form.get("photo"));
  if ("error" in photo) return photo;
  const { error } = await supabase.rpc("add_loan_photo", { p_loan: id, p_path: photo.path });
  revalidatePath("/", "layout");
  return error ? { error: explain(error) } : { ok: "เพิ่มรูปแล้ว" };
}

export async function confirmReturn(id: string, _: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireStudent();
  const returned = date(form, "returned_on");
  const damaged = form.get("damaged") === "on";
  const damage = damaged ? int(form, "damage", 1, 10_000_000) : 0;
  if (!returned) return { error: "เลือกวันที่ได้ของคืน" };
  if (damage === null) return { error: "ใส่ค่าซ่อมเป็นตัวเลขมากกว่า 0" };
  const { error } = await supabase.rpc("confirm_return", {
    p_loan: id,
    p_returned_on: returned,
    p_damage: damage,
    p_note: damaged ? field(form, "note").slice(0, 500) : "",
  });
  revalidatePath("/", "layout");
  return error ? { error: explain(error) } : {};
}
