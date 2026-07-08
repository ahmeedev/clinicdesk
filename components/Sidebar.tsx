"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HeartPulse,
  LayoutDashboard,
  Pill,
  ReceiptText,
  Stethoscope,
  Ticket,
} from "lucide-react";
import { CLINIC } from "@/lib/config";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tokens", label: "Patient Tokens", icon: Ticket },
  { href: "/medicines", label: "Medicine Stock", icon: Pill },
  { href: "/sales", label: "Sales & Receipts", icon: ReceiptText },
  { href: "/doctors", label: "Doctors", icon: Stethoscope },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 z-40 flex h-screen w-16 shrink-0 flex-col bg-gradient-to-b from-blue-950 to-blue-900 lg:w-64">
      <div className="flex items-center gap-3 px-3 py-5 lg:px-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500 text-white shadow-lg shadow-blue-950/40">
          <HeartPulse className="h-5 w-5" />
        </div>
        <div className="hidden min-w-0 lg:block">
          <p className="truncate text-base font-bold text-white">ClinicDesk</p>
          <p className="truncate text-xs text-blue-300">{CLINIC.tagline}</p>
        </div>
      </div>

      <nav className="mt-2 flex-1 space-y-1 px-2 lg:px-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              title={label}
              className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-white/10 text-white"
                  : "text-blue-200/80 hover:bg-white/5 hover:text-white"
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-blue-400" />
              )}
              <Icon className="h-5 w-5 shrink-0" />
              <span className="hidden truncate lg:inline">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-white/10 px-5 py-4 lg:block">
        <p className="text-xs font-medium text-blue-200">{CLINIC.name}</p>
        <p className="mt-0.5 text-[11px] text-blue-400">{CLINIC.phone}</p>
      </div>
    </aside>
  );
}
