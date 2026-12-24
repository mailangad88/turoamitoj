"use client";

import { usePathname } from "next/navigation";

// The public header and footer, everywhere except the admin.
export function SiteChrome({ header, footer, after, children }: { header: React.ReactNode; footer: React.ReactNode; after?: React.ReactNode; children: React.ReactNode }) {
  const admin = usePathname()?.startsWith("/admin");
  if (admin) return <>{children}</>;
  return (
    <>
      {header}
      <main id="main">{children}</main>
      {footer}
      {after}
    </>
  );
}
