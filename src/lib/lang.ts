import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { createL } from "./i18n";

/** ภาษาที่คนดูเลือกไว้ ถ้ายังไม่เคยเลือกใช้ภาษาไทย */
export const getL = cache(async () => createL((await cookies()).get("lang")?.value === "en" ? "en" : "th"));

export const pageTitle = (title: string) => async () => ({ title: `${(await getL()).t(title)} · starTUp` });
