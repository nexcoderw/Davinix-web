import type { Metadata } from "next";
import { PasswordResetConfirmForm } from "@/components/auth/AccountAccessForms";
import { ScenicAuthShell } from "@/components/auth/AuthLayout";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ uid?: string; token?: string }>;
}) {
  const { uid = "", token = "" } = await searchParams;
  return (
    <ScenicAuthShell
      src="/Violet Mountain Valley at Midnight-4.png"
      backHref="/login"
      backLabel="Back to log in"
      imagePosition="center"
    >
      <PasswordResetConfirmForm uid={uid} token={token} />
    </ScenicAuthShell>
  );
}
