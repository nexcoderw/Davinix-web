import { PasswordResetConfirmForm } from "@/components/auth/AccountAccessForms";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ uid?: string; token?: string }>;
}) {
  const { uid = "", token = "" } = await searchParams;
  return (
    <main className="auth-shell">
      <div className="ambient-glow ambient-glow--primary" aria-hidden="true" />
      <PasswordResetConfirmForm uid={uid} token={token} />
    </main>
  );
}
