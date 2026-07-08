"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Pill,
  Plus,
  ReceiptText,
  Stethoscope,
  Ticket,
  TrendingUp,
} from "lucide-react";
import { useClinic } from "@/lib/store";
import { cardCls, Badge, EmptyState, PageHeader, StatCard } from "@/components/ui";
import { dayAbbr, fmtClock, fmtDate, fmtMoney, fmtTime, todayStr } from "@/lib/utils";
import { TOKEN_STATUS_META } from "./tokens/status";

export default function DashboardPage() {
  const { tokens, doctors, medicines, sales } = useClinic();

  const today = todayStr();
  const todayAbbr = dayAbbr(today);

  const todayTokens = tokens
    .filter((t) => t.date === today)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const waiting = todayTokens.filter((t) => t.status === "waiting").length;

  const doctorsToday = doctors.filter(
    (d) => d.status === "available" && d.days.includes(todayAbbr)
  );

  const todaySales = sales.filter((s) => s.date.slice(0, 10) === today);
  const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);

  const lowStock = medicines
    .filter((m) => m.stock <= m.lowStockAt)
    .sort((a, b) => a.stock - b.stock);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={fmtDate(today)}
        actions={
          <>
            <Link
              href="/tokens?new=1"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" /> New Token
            </Link>
            <Link
              href="/sales?new=1"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
            >
              <ReceiptText className="h-4 w-4 text-blue-600" /> New Sale
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Today's Tokens"
          value={todayTokens.length}
          sub={`${waiting} waiting in queue`}
          icon={Ticket}
          tone="blue"
        />
        <StatCard
          label="Doctors Available Today"
          value={doctorsToday.length}
          sub={`of ${doctors.length} doctors`}
          icon={Stethoscope}
          tone="green"
        />
        <StatCard
          label="Today's Sales"
          value={fmtMoney(todayRevenue)}
          sub={`${todaySales.length} receipt${todaySales.length === 1 ? "" : "s"}`}
          icon={TrendingUp}
          tone="blue"
        />
        <StatCard
          label="Low Stock Items"
          value={lowStock.length}
          sub={lowStock.length > 0 ? "need restocking" : "all stocked up"}
          icon={AlertTriangle}
          tone={lowStock.length > 0 ? "red" : "green"}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Today's queue */}
        <section className={`${cardCls} xl:col-span-2`}>
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Today&apos;s Queue</h2>
            <Link
              href="/tokens"
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {todayTokens.length === 0 ? (
            <EmptyState
              icon={Ticket}
              title="No tokens yet today"
              hint="Generate a token to start the queue."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {todayTokens.slice(0, 6).map((t) => {
                const doctor = doctors.find((d) => d.id === t.doctorId);
                const meta = TOKEN_STATUS_META[t.status];
                return (
                  <li key={t.id} className="flex items-center gap-4 px-5 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
                      {String(t.tokenNumber).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {t.patientName}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {doctor?.name ?? "—"} · {fmtTime(t.createdAt)}
                      </p>
                    </div>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          {/* Low stock */}
          <section className={cardCls}>
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="font-semibold text-slate-900">Low Stock</h2>
              <Link
                href="/medicines"
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Manage <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {lowStock.length === 0 ? (
              <EmptyState icon={Pill} title="Stock levels look good" />
            ) : (
              <ul className="divide-y divide-slate-100">
                {lowStock.slice(0, 5).map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{m.name}</p>
                      <p className="text-xs text-slate-500">{m.category}</p>
                    </div>
                    <Badge tone={m.stock === 0 ? "red" : "amber"}>
                      {m.stock === 0 ? "Out of stock" : `${m.stock} left`}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Doctors today */}
          <section className={cardCls}>
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="font-semibold text-slate-900">On Duty Today</h2>
              <Link
                href="/doctors"
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Doctors <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {doctorsToday.length === 0 ? (
              <EmptyState icon={Stethoscope} title="No doctors on duty today" />
            ) : (
              <ul className="divide-y divide-slate-100">
                {doctorsToday.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{d.name}</p>
                      <p className="truncate text-xs text-slate-500">{d.specialization}</p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-500">
                      {fmtClock(d.startTime)} – {fmtClock(d.endTime)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
