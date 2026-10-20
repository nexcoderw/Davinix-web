import Link from "next/link";

export function Brand() {
  return (
    <Link className="site-brand" href="/" aria-label="DANIVIX home">
      <img src="/danivix-mark.svg" alt="" width="34" height="34" />
      <span>DANIVIX</span>
    </Link>
  );
}
