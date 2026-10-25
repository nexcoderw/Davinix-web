import type { Metadata } from "next";
import { BillingHub } from "@/components/platform/BillingHub";

export const metadata: Metadata = { title: "Plans, credits and billing" };

export default function BillingPage() {
  return <BillingHub />;
}
