import { redirect } from "next/navigation";
import { Page } from "@/components/Page";
import { getStudent } from "@/lib/auth";
import { LoginForm } from "./LoginForm";import { getL, pageTitle } from "@/lib/lang";


export const generateMetadata = pageTitle("เข้าสู่ระบบ");

export default async function Login() {
  const { t } = await getL();
  if (await getStudent()) redirect("/me");
  return (
    <Page title={t("เข้าสู่ระบบ")}>
      <LoginForm />
    </Page>
  );
}
