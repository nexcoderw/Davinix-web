import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  AdminResourcePage,
  type AdminResourceConfig,
} from "@/components/admin/AdminResourcePage";

const sections: Record<string, AdminResourceConfig> = {
  users: {
    title: "Users",
    description: "Support accounts using the protected administration API.",
    endpoint: "admin/users",
    icon: "user",
    search: true,
    columns: [
      { key: "email", label: "Email" },
      { key: "display_name", label: "Display name" },
      { key: "role", label: "Role" },
      { key: "is_active", label: "Active" },
      { key: "date_joined", label: "Joined" },
    ],
    actions: [
      {
        label: "Suspend",
        path: (row) => `admin/users/${row.id}/restrict`,
        body: (_row, reason) => ({ reason }),
        tone: "danger",
      },
      {
        label: "Reactivate",
        path: (row) => `admin/users/${row.id}/restore`,
        body: (_row, reason) => ({ reason }),
      },
    ],
  },
  creators: {
    title: "Creators",
    description: "Review creator accounts and verification state.",
    endpoint: "admin/creators",
    icon: "user",
    search: true,
    columns: [
      { key: "display_name", label: "Creator" },
      { key: "email", label: "Email" },
      { key: "verified", label: "Verified" },
      { key: "created_at", label: "Created" },
    ],
  },
  movies: {
    title: "Movies",
    description: "Inspect story productions and publication state.",
    endpoint: "admin/movies",
    icon: "film",
    search: true,
    status: true,
    columns: [
      { key: "title", label: "Title" },
      { key: "creator", label: "Creator" },
      { key: "status", label: "Status" },
      { key: "created_at", label: "Created" },
    ],
  },
  moderation: {
    title: "Moderation",
    description: "Resolve reported content with an auditable decision.",
    endpoint: "admin/moderation",
    icon: "compass",
    status: true,
    columns: [
      { key: "id", label: "Case" },
      { key: "status", label: "Status" },
      { key: "reason", label: "Reason" },
      { key: "created_at", label: "Created" },
    ],
    actions: [
      {
        label: "Hide",
        path: (row) => `admin/moderation/${row.id}/decision`,
        body: (_row, reason) => ({ decision: "hide", reason }),
        tone: "danger",
      },
      {
        label: "Restore",
        path: (row) => `admin/moderation/${row.id}/decision`,
        body: (_row, reason) => ({ decision: "restore", reason }),
      },
      {
        label: "Dismiss",
        path: (row) => `admin/moderation/${row.id}/decision`,
        body: (_row, reason) => ({ decision: "dismiss", reason }),
      },
    ],
  },
  reports: {
    title: "Reports",
    description: "Review submitted reports without exposing reporter identity.",
    endpoint: "admin/reports",
    icon: "compass",
    status: true,
    columns: [
      { key: "id", label: "Reference" },
      { key: "target_type", label: "Content type" },
      { key: "target_label", label: "Reported resource" },
      { key: "reason", label: "Reason" },
      { key: "status", label: "Status" },
      { key: "created_at", label: "Submitted" },
    ],
    actions: [
      {
        label: "Resolve",
        path: (row) => `admin/reports/${row.id}/decision`,
        body: (_row, reason) => ({ decision: "reviewed", reason }),
      },
      {
        label: "Dismiss",
        path: (row) => `admin/reports/${row.id}/decision`,
        body: (_row, reason) => ({ decision: "dismissed", reason }),
      },
    ],
  },
  jobs: {
    title: "AI jobs",
    description:
      "Monitor generation jobs and failures without exposing payloads.",
    endpoint: "admin/ai/jobs",
    icon: "sparkles",
    status: true,
    columns: [
      { key: "id", label: "Job" },
      { key: "status", label: "Status" },
      { key: "job_type", label: "Type" },
      { key: "created_at", label: "Created" },
    ],
  },
  transactions: {
    title: "Transactions",
    description: "Review payment activity returned by the finance API.",
    endpoint: "admin/billing/transactions",
    icon: "library",
    columns: [
      { key: "id", label: "Transaction" },
      { key: "status", label: "Status" },
      { key: "amount", label: "Amount" },
      { key: "currency", label: "Currency" },
      { key: "created_at", label: "Created" },
    ],
  },
  subscriptions: {
    title: "Subscriptions",
    description: "Inspect active and historical subscription records.",
    endpoint: "admin/billing/subscriptions",
    icon: "bookmark",
    columns: [
      { key: "id", label: "Subscription" },
      { key: "status", label: "Status" },
      { key: "plan", label: "Plan" },
      { key: "created_at", label: "Created" },
    ],
  },
  credits: {
    title: "Credit wallets",
    description:
      "Inspect credit balances; changes remain in the billing service.",
    endpoint: "admin/billing/credits",
    icon: "sparkles",
    columns: [
      { key: "user_id", label: "User" },
      { key: "available_credits", label: "Available" },
      { key: "reserved_credits", label: "Reserved" },
      { key: "updated_at", label: "Updated" },
    ],
  },
  payouts: {
    title: "Payouts",
    description: "Review creator payout requests with a required audit reason.",
    endpoint: "admin/payouts",
    icon: "library",
    status: true,
    columns: [
      { key: "id", label: "Payout" },
      { key: "status", label: "Status" },
      { key: "amount", label: "Amount" },
      { key: "currency", label: "Currency" },
      { key: "created_at", label: "Created" },
    ],
  },
  analytics: {
    title: "Analytics",
    description: "Read-only aggregate metrics from the authoritative database.",
    endpoint: "admin/analytics",
    icon: "compass",
    columns: [
      { key: "registrations", label: "Registrations" },
      { key: "movie_views", label: "Movie views" },
      { key: "completed_progress", label: "Completed progress" },
      { key: "creator_follows", label: "Creator follows" },
    ],
  },
  "audit-logs": {
    title: "Audit logs",
    description: "Review staff actions and their recorded outcomes.",
    endpoint: "admin/audit-logs",
    icon: "library",
    columns: [
      { key: "created_at", label: "Time" },
      { key: "actor_email", label: "Actor" },
      { key: "action", label: "Action" },
      { key: "target_type", label: "Target" },
      { key: "outcome", label: "Outcome" },
    ],
  },
  settings: {
    title: "Platform settings",
    description: "Update operational settings with an explicit audit reason.",
    endpoint: "admin/settings",
    icon: "settings",
    columns: [
      { key: "key", label: "Setting" },
      { key: "value", label: "Value" },
      { key: "updated_at", label: "Updated" },
    ],
  },
  health: {
    title: "System health",
    description: "Check service health and operational dependencies.",
    endpoint: "admin/system/health",
    icon: "sparkles",
    columns: [
      { key: "service", label: "Service" },
      { key: "status", label: "Status" },
      { key: "detail", label: "Detail" },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const config = sections[(await params).section];
  return { title: config?.title ?? "Admin" };
}

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const config = sections[(await params).section];
  if (!config) notFound();
  return <AdminResourcePage config={config} />;
}
