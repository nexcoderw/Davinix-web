import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { safeReturnTo } from "@/lib/auth/return-to";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="auth-shell">
      <div className="ambient-glow ambient-glow--primary" aria-hidden="true" />
      <LoginForm returnTo={safeReturnTo(params.returnTo)} />
    </main>
  );
}
