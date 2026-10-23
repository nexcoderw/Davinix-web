import type { Metadata } from "next";
import { CommunityHub } from "@/components/platform/CommunityHub";
import { getDiscoveryCatalog } from "@/lib/catalog/api";

export const metadata: Metadata = { title: "Community" };
export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  try {
    const catalog = await getDiscoveryCatalog("movie");
    return <CommunityHub titles={catalog.trending} />;
  } catch {
    return <CommunityHub titles={[]} />;
  }
}
