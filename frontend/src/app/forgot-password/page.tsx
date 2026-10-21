import { PasswordResetRequestForm } from "@/components/auth/AccountAccessForms";

export default function ForgotPasswordPage() {
  return (
    <main className="auth-shell">
      <div className="ambient-glow ambient-glow--primary" aria-hidden="true" />
      <PasswordResetRequestForm />
    </main>
  );
}
