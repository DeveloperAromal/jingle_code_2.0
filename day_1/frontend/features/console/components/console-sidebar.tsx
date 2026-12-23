"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import type { User } from "@/features/auth/types";
import { CONSOLE_TABS } from "../constant";
import { LogoutButton } from "./logout-button";

function Tabs({ pathname }: { pathname: string | null }) {
  return CONSOLE_TABS.map(({ href, label, icon: Icon }) => {
    const isActive = pathname === href || pathname?.startsWith(`${href}/`);

    return (
      <Link
        key={href}
        href={href}
        aria-current={isActive ? "page" : undefined}
        className={`flex h-9 shrink-0 items-center gap-2.5 rounded-md px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${
          isActive
            ? "bg-accent font-medium text-accent-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <Icon aria-hidden className="size-4 shrink-0" />
        {label}
      </Link>
    );
  });
}

function CurrentTabs() {
  return <Tabs pathname={usePathname()} />;
}

export function ConsoleSidebar({ user }: { user: User }) {
  return (
    <aside className="flex flex-col border-b border-border md:sticky md:top-0 md:h-dvh md:border-r md:border-b-0">
      <div className="flex items-center justify-between gap-3 px-5 pt-4 md:px-6 md:pt-6">
        <p className="font-semibold tracking-tight">Console</p>
        <LogoutButton size="small" className="md:hidden" />
      </div>
      <nav
        aria-label="Console"
        className="flex gap-1 overflow-x-auto p-3 md:flex-1 md:flex-col md:overflow-x-visible md:overflow-y-auto"
      >
        <Suspense fallback={<Tabs pathname={null} />}>
          <CurrentTabs />
        </Suspense>
      </nav>
      <div className="hidden gap-4 border-t border-border p-3 md:grid">
        <div className="min-w-0 px-3 pt-1 text-sm">
          <p className="truncate font-medium">{user.name}</p>
          <p className="truncate text-muted-foreground">{user.email}</p>
        </div>
        <LogoutButton />
      </div>
    </aside>
  );
}
