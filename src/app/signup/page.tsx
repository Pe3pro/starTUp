import { redirect } from "next/navigation";
import { Page } from "@/components/Page";
import { getStudent } from "@/lib/auth";
import { SignupForm } from "./SignupForm";

export const metadata = { title: "สมัครสมาชิก · starTUp" };

export default async function Signup() {
  if (await getStudent()) redirect("/me");
  return (
    <Page title="สมัครสมาชิก">
      <SignupForm />
    </Page>
  );
}
