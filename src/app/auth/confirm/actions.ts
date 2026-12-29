"use server";

import { redirect } from "next/navigation";
import { field } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";

export async function confirm(form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type: "email", token_hash: field(form, "token_hash") });
  redirect(error ? "/auth/confirm?failed=1" : "/me?welcome=1");
}
