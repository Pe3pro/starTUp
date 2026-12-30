const MAX_SIDE = 1600;

/** ย่อรูปก่อนส่ง ประหยัดเน็ต และตัดตำแหน่ง GPS ที่ติดมากับรูปออก */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.82));
  if (!blob) throw new Error("shrink_failed");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

/** ย่อทุกรูปในช่อง photo ไฟล์ CV ส่งไปตามเดิม ทำตอนส่งเสมอ จึงไม่มีทางส่งรูปต้นฉบับที่ยังย่อไม่เสร็จ */
export async function shrinkPhotos(form: FormData) {
  for (const [name, value] of [...form.entries()]) {
    if (name === "photo" && value instanceof File && value.size > 0) form.set(name, await shrink(value));
  }
}
