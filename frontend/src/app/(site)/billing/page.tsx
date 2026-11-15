import type { Metadata } from "next";
import { BillingHub } from "@/components/platform/BillingHub";

export const metadata: Metadata = { title: "Plans and billing" };

export default function BillingPage() {
  return <BillingHub />;
}
