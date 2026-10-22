import type { Metadata } from "next";
import { OnboardingFlow } from "@/components/auth/OnboardingFlow";

export const metadata: Metadata = { title: "Create your profile" };

export default function OnboardingPage() {
  return <OnboardingFlow />;
}
