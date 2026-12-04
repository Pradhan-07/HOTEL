"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  BookOpenCheck,
  BedDouble,
  Users,
  Inbox,
  Sparkles,
  Megaphone,
  BarChart3,
  LogOut,
  Menu,
  X,
} from "lucide-react";

interface AdminUser {
  name: string;
  email: string;
  role: string;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: BookOpenCheck },
  { href: "/admin/calendar", label: "Availability Calendar", icon: CalendarDays },
  { href: "/admin/rooms", label: "Rooms & Rates", icon: BedDouble },
  { href: "/admin/guests", label: "Guests CRM", icon: Users },
  { href: "/admin/leads", label: "Leads & Enquiries", icon: Inbox },
  { href: "/admin/housekeeping", label: "Housekeeping", icon: Sparkles },
  { href: "/admin/marketing", label: "Offers, Reviews & CMS", icon: Megaphone },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
];

export function AdminShell({
  user,
  children,
}: {
  user: AdminUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-cream-100 flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-forest-900 text-cream-100 flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="p-5 border-b border-cream-100/10 flex items-center justify-between">
            <div>
              <p className="font-serif text-lg font-semibold text-gold-400">Toppers Corner</p>
              <p className="text-[11px] text-cream-300">Hotel Management PMS</p>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden text-cream-200"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? "bg-gold-500 text-forest-900 font-semibold"
                      : "text-cream-200 hover:bg-forest-800"
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-cream-100/10 space-y-3">
          <div className="px-3 py-2 rounded-xl bg-forest-800/80 text-xs">
            <p className="font-semibold text-cream-50 truncate">{user.name}</p>
            <p className="text-gold-400 font-bold uppercase text-[10px] mt-0.5">
              Role: {user.role}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-cream-100/20 text-xs font-semibold hover:bg-forest-800 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-forest-900/10 px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-forest-900/15"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold">
              Demo Data Active (40 Seeded Bookings)
            </span>
          </div>
          <Link href="/pitch" className="text-xs font-semibold text-forest-800 hover:underline mr-28 sm:mr-32">
            View Owner Pitch →
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
