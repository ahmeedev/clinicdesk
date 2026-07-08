"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Pencil,
  Plus,
  Printer,
  Search,
  Ticket,
  Trash2,
} from "lucide-react";
import { useClinic } from "@/lib/store";
import type { Gender, Token, TokenStatus } from "@/lib/types";
import { fmtDate, fmtTime, todayStr } from "@/lib/utils";
import {
  Field,
  Modal,
  PageHeader,
  btnOutline,
  btnPrimary,
  cardCls,
  iconBtn,
  inputBase,
  inputCls,
} from "@/components/ui";
import { TokenSlip } from "@/components/Printables";
import { TOKEN_STATUS_META, TOKEN_STATUS_ORDER } from "./status";

interface TokenForm {
  patientName: string;
  age: string;
  gender: Gender;
  phone: string;
  doctorId: string;
  complaint: string;
}

const EMPTY_FORM: TokenForm = {
  patientName: "",
  age: "",
  gender: "Male",
  phone: "",
  doctorId: "",
  complaint: "",
};

export default function TokensPage() {
  const { tokens, doctors, addToken, updateToken, deleteToken } = useClinic();

  const [date, setDate] = useState(todayStr());
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | TokenStatus>("all");
  const [query, setQuery] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Token | null>(null);
  const [form, setForm] = useState<TokenForm>(EMPTY_FORM);
  const [slipToken, setSlipToken] = useState<Token | null>(null);

  // Support /tokens?new=1 quick action from the dashboard.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("new")) {
      openCreate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tokens
      .filter((t) => t.date === date)
      .filter((t) => doctorFilter === "all" || t.doctorId === doctorFilter)
      .filter((t) => statusFilter === "all" || t.status === statusFilter)
      .filter(
        (t) =>
          !q ||
          t.patientName.toLowerCase().includes(q) ||
          t.phone.toLowerCase().includes(q)
      )
      .sort(
        (a, b) =>
          a.doctorId.localeCompare(b.doctorId) || a.tokenNumber - b.tokenNumber
      );
  }, [tokens, date, doctorFilter, statusFilter, query]);

  const dayTokens = tokens.filter((t) => t.date === date);
  const countBy = (s: TokenStatus) => dayTokens.filter((t) => t.status === s).length;

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, doctorId: "" });
    setFormOpen(true);
  }

  function openEdit(token: Token) {
    setEditing(token);
    setForm({
      patientName: token.patientName,
      age: token.age,
      gender: token.gender,
      phone: token.phone,
      doctorId: token.doctorId,
      complaint: token.complaint,
    });
    setFormOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.patientName.trim() || !form.doctorId) return;
    if (editing) {
      updateToken(editing.id, { ...form, patientName: form.patientName.trim() });
      setFormOpen(false);
    } else {
      const token = addToken({ ...form, patientName: form.patientName.trim() });
      setFormOpen(false);
      setSlipToken(token); // show the printable slip right away
    }
  }

  function handleDelete(token: Token) {
    if (confirm(`Delete token #${token.tokenNumber} for ${token.patientName}?`)) {
      deleteToken(token.id);
    }
  }

  const slipDoctor = slipToken
    ? doctors.find((d) => d.id === slipToken.doctorId)
    : undefined;

  return (
    <>
      <PageHeader
        title="Patient Tokens"
        subtitle="Generate queue tokens and manage patient visits"
        actions={
          <button type="button" className={btnPrimary} onClick={openCreate}>
            <Plus className="h-4 w-4" /> New Token
          </button>
        }
      />

      {/* Day summary */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            ["Total", dayTokens.length, "text-slate-900"],
            ["Waiting", countBy("waiting"), "text-amber-600"],
            ["In Consultation", countBy("in-progress"), "text-blue-600"],
            ["Completed", countBy("completed"), "text-emerald-600"],
          ] as const
        ).map(([label, count, color]) => (
          <div key={label} className={`${cardCls} px-4 py-3`}>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {label}
            </p>
            <p className={`mt-1 text-xl font-bold ${color}`}>{count}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className={`${cardCls} mb-5 flex flex-wrap items-center gap-3 p-4`}>
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className={`${inputCls} pl-9`}
            placeholder="Search patient name or phone…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <input
          type="date"
          className={`${inputBase} w-auto`}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <select
          className={`${inputBase} w-auto`}
          value={doctorFilter}
          onChange={(e) => setDoctorFilter(e.target.value)}
        >
          <option value="all">All doctors</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <select
          className={`${inputBase} w-auto`}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | TokenStatus)}
        >
          <option value="all">All statuses</option>
          {TOKEN_STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {TOKEN_STATUS_META[s].label}
            </option>
          ))}
        </select>
      </div>

      {/* Token table */}
      <div className={`${cardCls} overflow-hidden`}>
        {filtered.length === 0 ? (
          <EmptyTokens hasAny={dayTokens.length > 0} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3 font-semibold">Token</th>
                  <th className="px-5 py-3 font-semibold">Patient</th>
                  <th className="px-5 py-3 font-semibold">Phone</th>
                  <th className="px-5 py-3 font-semibold">Doctor</th>
                  <th className="px-5 py-3 font-semibold">Issued</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => {
                  const doctor = doctors.find((d) => d.id === t.doctorId);
                  return (
                    <tr key={t.id} className="transition-colors hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
                          {String(t.tokenNumber).padStart(2, "0")}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900">{t.patientName}</p>
                        <p className="text-xs text-slate-500">
                          {[t.age && `${t.age} yrs`, t.gender].filter(Boolean).join(" · ")}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{t.phone || "—"}</td>
                      <td className="px-5 py-3">
                        <p className="text-slate-900">{doctor?.name ?? "—"}</p>
                        <p className="text-xs text-slate-500">
                          {doctor?.specialization ?? ""}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{fmtTime(t.createdAt)}</td>
                      <td className="px-5 py-3">
                        <select
                          value={t.status}
                          onChange={(e) =>
                            updateToken(t.id, { status: e.target.value as TokenStatus })
                          }
                          className={`rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none`}
                        >
                          {TOKEN_STATUS_ORDER.map((s) => (
                            <option key={s} value={s}>
                              {TOKEN_STATUS_META[s].label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            className={iconBtn}
                            title="Print token slip"
                            onClick={() => setSlipToken(t)}
                          >
                            <Printer className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            className={iconBtn}
                            title="Edit patient details"
                            onClick={() => openEdit(t)}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            className={`${iconBtn} hover:bg-red-50 hover:text-red-600`}
                            title="Delete token"
                            onClick={() => handleDelete(t)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / edit modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit Token #${editing.tokenNumber}` : "Generate New Token"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Patient name" required>
            <input
              className={inputCls}
              value={form.patientName}
              onChange={(e) => setForm({ ...form, patientName: e.target.value })}
              placeholder="e.g. Ali Raza"
              required
              autoFocus
            />
          </Field>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="Age">
              <input
                className={inputCls}
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="e.g. 35"
                inputMode="numeric"
              />
            </Field>
            <Field label="Gender">
              <select
                className={inputCls}
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </Field>
            <Field label="Phone" className="col-span-2 sm:col-span-1">
              <input
                className={inputCls}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="e.g. +92 300 1234567"
              />
            </Field>
          </div>
          <Field label="Doctor" required>
            <select
              className={inputCls}
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              required
            >
              <option value="" disabled>
                Select a doctor…
              </option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id} disabled={d.status === "on-leave"}>
                  {d.name} — {d.specialization}
                  {d.status === "on-leave" ? " (on leave)" : ""}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Complaint / notes">
            <textarea
              className={`${inputCls} resize-none`}
              rows={2}
              value={form.complaint}
              onChange={(e) => setForm({ ...form, complaint: e.target.value })}
              placeholder="Short note about the visit (optional)"
            />
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className={btnOutline} onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" className={btnPrimary}>
              {editing ? "Save Changes" : "Generate Token"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable slip */}
      <Modal
        open={slipToken !== null}
        onClose={() => setSlipToken(null)}
        title="Token Slip"
        width="max-w-sm"
        footer={
          <>
            <button type="button" className={btnOutline} onClick={() => setSlipToken(null)}>
              Close
            </button>
            <button type="button" className={btnPrimary} onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print Slip
            </button>
          </>
        }
      >
        {slipToken && (
          <div id="print-area" className="rounded-xl border border-dashed border-slate-300">
            <TokenSlip token={slipToken} doctor={slipDoctor} />
          </div>
        )}
      </Modal>
    </>
  );
}

function EmptyTokens({ hasAny }: { hasAny: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
        <Ticket className="h-7 w-7" />
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-700">
        {hasAny ? "No tokens match your filters" : "No tokens for this day"}
      </p>
      <p className="mt-1 max-w-sm text-sm text-slate-400">
        {hasAny
          ? "Try clearing the search or changing the filters."
          : `Click "New Token" to register a patient and generate their queue number. (${fmtDate(todayStr())})`}
      </p>
    </div>
  );
}
