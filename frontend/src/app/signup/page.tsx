import type { Metadata } from "next";
import { AuthArtwork } from "@/components/auth/AuthLayout";
import { SignUpForm } from "@/components/auth/AccountAccessForms";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <main className="auth-split auth-split--signup">
      <AuthArtwork
        src="/Braided warrior over a golden kingdom-1.png"
        eyebrow="WATCH. CREATE. DISCOVER."
        title={
          <>
            Every great story starts
            <br /> with you.
          </>
        }
        description={
          <>
            Stream incredible stories.
            <br /> Create with powerful AI.
            <br /> Discover a bolder tomorrow.
          </>
        }
        imagePosition="49% center"
      />
      <SignUpForm />
    </main>
  );
}
