"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Today", icon: "◉" },
  { href: "/week", label: "Week", icon: "▦" },
  { href: "/overview", label: "Overview", icon: "◈" },
  { href: "/motivation", label: "Motivation", icon: "✦" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-whoop-border bg-whoop-surface/95 backdrop-blur supports-[backdrop-filter]:bg-whoop-surface/80">
      <div className="flex items-center justify-around h-16 px-2">
        {tabs.map(({ href, label, icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[72px] py-2 rounded-xl transition-colors ${
                active ? "text-whoop-green" : "text-whoop-muted hover:text-zinc-300"
              }`}
            >
              <span className="text-lg" aria-hidden>{icon}</span>
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
