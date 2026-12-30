// ใช้ทั้งในเบราว์เซอร์และเซิร์ฟเวอร์ ค่าตรงกับถัง resumes ใน migration
export const RESUME_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};
const MAX_BYTES = 4 * 1024 * 1024;

const extension = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";
// ดูจากนามสกุล เพราะบางเครื่องไม่บอกชนิดของไฟล์ Word มาให้
export const resumeType = (name: string) => (name.includes(".") && Object.hasOwn(RESUME_TYPES, extension(name)) ? { ext: extension(name), type: RESUME_TYPES[extension(name)] } : null);

export function resumeProblem(file: File) {
  if (!resumeType(file.name)) return "ใช้ได้เฉพาะไฟล์ PDF, Word, JPG หรือ PNG";
  if (file.size > MAX_BYTES) return "ไฟล์ต้องไม่เกิน 4 MB";
  return null;
}
