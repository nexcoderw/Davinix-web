import Link from "next/link";
import { Icon } from "@/components/icons/Icon";

export function AdminSectionPlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <main className="admin-content">
      <header className="admin-page-heading">
        <div>
          <span>ADMIN FOUNDATION</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </header>
      <section className="admin-state admin-state--empty">
        <Icon name="sparkles" />
        <span>PHASE 1 FOUNDATION</span>
        <h2>{title} tools are intentionally not enabled yet.</h2>
        <p>
          This destination is connected to the protected admin shell. Its data
          operations will be added in a later phase without duplicating existing
          Django models.
        </p>
        <Link className="button button--secondary" href="/admin">
          Return to overview
        </Link>
      </section>
    </main>
  );
}
