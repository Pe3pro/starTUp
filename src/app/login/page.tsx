import { redirect } from "next/navigation";
import { Page } from "@/components/Page";
import { getStudent } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "เข้าสู่ระบบ · starTUp" };

export default async function Login() {
  if (await getStudent()) redirect("/me");
  return (
    <Page title="เข้าสู่ระบบ">
      <LoginForm />
    </Page>
  );
}
