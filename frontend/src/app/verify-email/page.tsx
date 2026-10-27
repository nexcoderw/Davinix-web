import type { Metadata } from "next";
import { EmailVerificationForm } from "@/components/auth/AccountAccessForms";
import { ScenicAuthShell } from "@/components/auth/AuthLayout";

export const metadata: Metadata = { title: "Verify email" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; email?: string; sent?: string }>;
}) {
  const { token = "", email = "", sent = "1" } = await searchParams;
  return (
    <ScenicAuthShell
      src="/Violet Mountain Valley at Midnight-4.png"
      backHref="/login"
      backLabel="Back to log in"
      imagePosition="center"
    >
      <EmailVerificationForm
        token={token}
        initialEmail={email}
        initialDeliverySucceeded={sent !== "0"}
      />
    </ScenicAuthShell>
  );
}
