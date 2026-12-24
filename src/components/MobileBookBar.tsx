"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { contact, smsHref } from "@/config/site";

// A thumb-reach Book button on phones. Hidden on pages that already carry their own booking panel.
export function MobileBookBar() {
  const path = usePathname() ?? "/";
  if (path.startsWith("/book") || path.startsWith("/cars/") || path.startsWith("/contact")) return null;
  return (
    <>
      <div className="h-20 sm:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:hidden">
        <div className="flex gap-2">
          <Link href="/cars" className="btn-brand flex-1 py-3 text-[16px]">
            See prices for your dates
          </Link>
          <Link
            href={contact.phone ? smsHref(contact.phone) : "/contact"}
            aria-label={contact.phone ? "Text us" : "Ask a question"}
            className="inline-flex w-14 items-center justify-center rounded-md border border-line text-ink"
          >
            <MessageCircle size={22} />
          </Link>
        </div>
      </div>
    </>
  );
}
