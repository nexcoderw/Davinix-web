import type { Metadata } from "next";
import { CreatorsDirectory } from "@/components/platform/CreatorsDirectory";

export const metadata: Metadata = { title: "Creators" };

export default function CreatorsPage() {
  return <CreatorsDirectory />;
}
