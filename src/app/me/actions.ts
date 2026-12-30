"use server";

import { revalidatePath } from "next/cache";
import { field, type FormState } from "@/lib/account";
import { requireStudent } from "@/lib/auth";
import { BAD_LINK, explain, isLink, lookingFor, tags } from "@/lib/forms";
import { dropPhoto, optionalPhoto, uploadPhoto } from "@/lib/photos";

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const { user, supabase } = await requireStudent();
  const values = Object.fromEntries(
    ["display_name", "faculty", "bio", "portfolio_url", "availability", "looking_note", "line_id", "phone", "other"].map((k) => [k, field(form, k)]),
  );
  const skills = tags(form, "skills");
  const looking = lookingFor(form);

  if (!values.display_name) return { error: "ใส่ชื่อที่ให้เพื่อนเห็น", values };
  if (skills.length > 20) return { error: "ใส่ทักษะได้ไม่เกิน 20 อย่าง", values };
  if (typeof looking === "string") return { error: looking, values };
  if (!isLink(values.portfolio_url)) return { error: BAD_LINK, values };
  const photo = await optionalPhoto(supabase, user.id, form.get("photo"));
  if ("error" in photo) return { ...photo, values };

  const { display_name, faculty, bio, portfolio_url, availability, line_id, phone, other } = values;
  const before = photo.path ? await supabase.from("profiles").select("photo_path").eq("id", user.id).single() : null;
  const profile = await supabase
    .from("profiles")
    .update({ display_name, faculty, bio, skills, portfolio_url, availability, ...looking, ...(photo.path && { photo_path: photo.path }) })
    .eq("id", user.id)
    .select("id")
    .single();
  await dropPhoto(supabase, profile.error ? photo.path : (before?.data?.photo_path ?? ""));
  const contact = await supabase.from("contacts").update({ line_id, phone, other }).eq("user_id", user.id).select("user_id").single();
  if (profile.error || contact.error) return { error: "บันทึกไม่สำเร็จ ตรวจความยาวข้อความแล้วลองใหม่", values };

  revalidatePath("/", "layout");
  return { ok: "บันทึกโปรไฟล์แล้ว", values };
}

export async function addPortfolio(_: FormState, form: FormData): Promise<FormState> {
  const { user, supabase } = await requireStudent();
  const title = field(form, "title");
  if (!title) return { error: "ใส่ชื่อผลงาน" };
  const photo = await uploadPhoto(supabase, user.id, form.get("photo"));
  if ("error" in photo) return photo;
  const { error } = await supabase.from("portfolio_items").insert({ title, photo_path: photo.path });
  if (error) {
    await dropPhoto(supabase, photo.path);
    return { error: explain(error) };
  }
  revalidatePath("/", "layout");
  return { ok: "เพิ่มผลงานแล้ว" };
}

export async function removePortfolio(id: string): Promise<FormState> {
  const { user, supabase } = await requireStudent();
  const { data, error } = await supabase.from("portfolio_items").delete().eq("id", id).eq("owner_id", user.id).select("photo_path").maybeSingle();
  if (error) return { error: explain(error) };
  await dropPhoto(supabase, data?.photo_path ?? "");
  revalidatePath("/", "layout");
  return {};
}

export async function requestDeletion(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireStudent();
  if (form.get("sure") !== "on") return { error: "ติ๊กช่องยืนยันก่อนส่งคำขอ" };
  const { error } = await supabase.from("deletion_requests").insert({ reason: field(form, "reason").slice(0, 500) });
  if (error && error.code !== "23505") return { error: "ส่งคำขอไม่สำเร็จ ลองใหม่อีกครั้ง" };
  revalidatePath("/me", "layout");
  return {};
}

export async function cancelDeletion() {
  const { user, supabase } = await requireStudent();
  const { error } = await supabase.from("deletion_requests").update({ status: "cancelled" }).eq("user_id", user.id).eq("status", "pending");
  if (error) throw new Error("cancel_failed");
  revalidatePath("/me", "layout");
}
