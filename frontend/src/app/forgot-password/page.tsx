import type { Metadata } from "next";
import { PasswordResetRequestForm } from "@/components/auth/AccountAccessForms";
import { ScenicAuthShell } from "@/components/auth/AuthLayout";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <ScenicAuthShell
      src="/Golden Dawn Over a Misty Castle Valley-2.png"
      backHref="/login"
      backLabel="Back to log in"
      imagePosition="center"
    >
      <PasswordResetRequestForm />
    </ScenicAuthShell>
  );
}
