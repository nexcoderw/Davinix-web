import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminSectionPlaceholder } from "@/components/admin/AdminSectionPlaceholder";

const sections = {
  stories: {
    title: "Stories",
    description: "Review and organize the existing DANIVIX story catalog.",
  },
  episodes: {
    title: "Episodes",
    description: "Monitor series structure and episode publication state.",
  },
  characters: {
    title: "Characters",
    description:
      "A future read-only view of characters already owned by stories and Studio projects.",
  },
  categories: {
    title: "Categories",
    description: "A future management surface for the existing genre catalog.",
  },
  media: {
    title: "Media Library",
    description:
      "A future operational view of existing media processing records.",
  },
  users: {
    title: "Users",
    description:
      "A future account-support view backed by the protected administration API.",
  },
  settings: {
    title: "Settings",
    description: "A future audited interface for existing platform settings.",
  },
} as const;

type Section = keyof typeof sections;

function sectionConfig(value: string) {
  return value in sections ? sections[value as Section] : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const config = sectionConfig((await params).section);
  return { title: config?.title ?? "Admin" };
}

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const config = sectionConfig((await params).section);
  if (!config) notFound();
  return <AdminSectionPlaceholder {...config} />;
}
