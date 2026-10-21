import type { Metadata } from "next";
import { AuthArtwork } from "@/components/auth/AuthLayout";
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
    <main className="auth-split auth-split--login">
      <AuthArtwork
        src="/Lone Traveler Beneath the Violet Moon-3.png"
        title={
          <>
            Welcome to your
            <br /> next adventure.
          </>
        }
        description={
          <>
            Movies to watch. Worlds to create.
            <br /> Stories with no limits.
          </>
        }
        imagePosition="54% center"
      />
      <LoginForm returnTo={safeReturnTo(params.returnTo)} />
    </main>
  );
}
