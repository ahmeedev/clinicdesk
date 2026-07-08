"use client";

import { useState, type FormEvent } from "react";
import {
  BadgeCheck,
  CalendarDays,
  Clock,
  DoorOpen,
  Mail,
  Pencil,
  Phone,
  Plus,
  Stethoscope,
  Trash2,
  Wallet,
} from "lucide-react";
import { useClinic } from "@/lib/store";
import type { Doctor, DoctorStatus } from "@/lib/types";
import { WEEKDAYS, dayAbbr, fmtClock, fmtMoney, initials, todayStr } from "@/lib/utils";
import {
  Badge,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  StatCard,
  btnOutline,
  btnPrimary,
  cardCls,
  iconBtn,
  inputCls,
  labelCls,
} from "@/components/ui";

interface DoctorForm {
  name: string;
  specialization: string;
  qualification: string;
  phone: string;
  email: string;
  room: string;
  fee: string;
  status: DoctorStatus;
  days: string[];
  startTime: string;
  endTime: string;
}

const EMPTY_FORM: DoctorForm = {
  name: "",
  specialization: "",
  qualification: "",
  phone: "",
  email: "",
  room: "",
  fee: "",
  status: "available",
  days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  startTime: "09:00",
  endTime: "17:00",
};

export default function DoctorsPage() {
  const { doctors, tokens, addDoctor, updateDoctor, deleteDoctor } = useClinic();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [form, setForm] = useState<DoctorForm>(EMPTY_FORM);

  const todayAbbr = dayAbbr(todayStr());
  const onDutyToday = doctors.filter(
    (d) => d.status === "available" && d.days.includes(todayAbbr)
  ).length;

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEdit(d: Doctor) {
    setEditing(d);
    setForm({
      name: d.name,
      specialization: d.specialization,
      qualification: d.qualification,
      phone: d.phone,
      email: d.email,
      room: d.room,
      fee: String(d.fee),
      status: d.status,
      days: [...d.days],
      startTime: d.startTime,
      endTime: d.endTime,
    });
    setFormOpen(true);
  }

  function toggleDay(day: string) {
    setForm((f) => ({
      ...f,
      days: f.days.includes(day) ? f.days.filter((d) => d !== day) : [...f.days, day],
    }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      specialization: form.specialization.trim(),
      qualification: form.qualification.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      room: form.room.trim(),
      fee: Math.max(0, Number(form.fee) || 0),
      status: form.status,
      days: WEEKDAYS.filter((d) => form.days.includes(d)),
      startTime: form.startTime,
      endTime: form.endTime,
    };
    if (!payload.name || !payload.specialization) return;
    if (editing) updateDoctor(editing.id, payload);
    else addDoctor(payload);
    setFormOpen(false);
  }

  function handleDelete(d: Doctor) {
    const tokenCount = tokens.filter((t) => t.doctorId === d.id).length;
    const warning =
      tokenCount > 0
        ? `\n${tokenCount} token(s) reference this doctor and will show "—" instead.`
        : "";
    if (confirm(`Remove ${d.name} from the clinic?${warning}`)) {
      deleteDoctor(d.id);
    }
  }

  return (
    <>
      <PageHeader
        title="Doctors"
        subtitle="Manage doctor profiles, fees and availability"
        actions={
          <button type="button" className={btnPrimary} onClick={openCreate}>
            <Plus className="h-4 w-4" /> Add Doctor
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Doctors" value={doctors.length} icon={Stethoscope} tone="blue" />
        <StatCard
          label="On Duty Today"
          value={onDutyToday}
          sub={todayAbbr}
          icon={BadgeCheck}
          tone="green"
        />
        <StatCard
          label="On Leave"
          value={doctors.filter((d) => d.status === "on-leave").length}
          icon={CalendarDays}
          tone="amber"
        />
      </div>

      {doctors.length === 0 ? (
        <div className={`${cardCls} mt-6`}>
          <EmptyState
            icon={Stethoscope}
            title="No doctors added yet"
            hint='Click "Add Doctor" to create the first profile.'
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {doctors.map((d) => {
            const available = d.status === "available";
            const todayDuty = available && d.days.includes(todayAbbr);
            return (
              <div key={d.id} className={`${cardCls} flex flex-col p-5`}>
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-lg font-bold text-white shadow-md shadow-blue-200">
                    {initials(d.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900">{d.name}</p>
                    <p className="truncate text-sm text-blue-600">{d.specialization}</p>
                    {d.qualification && (
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {d.qualification}
                      </p>
                    )}
                  </div>
                  <Badge tone={available ? (todayDuty ? "green" : "blue") : "amber"}>
                    {available ? (todayDuty ? "On duty today" : "Available") : "On leave"}
                  </Badge>
                </div>

                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 shrink-0 text-slate-400" />
                    Consultation fee:{" "}
                    <span className="font-semibold text-slate-900">{fmtMoney(d.fee)}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                    {fmtClock(d.startTime)} – {fmtClock(d.endTime)}
                  </p>
                  {d.room && (
                    <p className="flex items-center gap-2">
                      <DoorOpen className="h-4 w-4 shrink-0 text-slate-400" />
                      {d.room}
                    </p>
                  )}
                  {d.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                      {d.phone}
                    </p>
                  )}
                  {d.email && (
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                      <span className="truncate">{d.email}</span>
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {WEEKDAYS.map((day) => {
                    const active = d.days.includes(day);
                    return (
                      <span
                        key={day}
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                          active
                            ? day === todayAbbr
                              ? "bg-blue-600 text-white"
                              : "bg-blue-50 text-blue-700"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {day}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      updateDoctor(d.id, {
                        status: available ? "on-leave" : "available",
                      })
                    }
                    className={`text-sm font-medium ${
                      available
                        ? "text-amber-600 hover:text-amber-700"
                        : "text-emerald-600 hover:text-emerald-700"
                    }`}
                  >
                    {available ? "Mark on leave" : "Mark available"}
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      className={iconBtn}
                      title="Edit"
                      onClick={() => openEdit(d)}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className={`${iconBtn} hover:bg-red-50 hover:text-red-600`}
                      title="Delete"
                      onClick={() => handleDelete(d)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / edit modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Add Doctor"}
        width="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name" required>
              <input
                className={inputCls}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Dr. Ayesha Khan"
                required
                autoFocus
              />
            </Field>
            <Field label="Specialization" required>
              <input
                className={inputCls}
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                placeholder="e.g. General Physician"
                required
              />
            </Field>
            <Field label="Qualification" className="sm:col-span-2">
              <input
                className={inputCls}
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                placeholder="e.g. MBBS, FCPS (Medicine)"
              />
            </Field>
            <Field label="Phone">
              <input
                className={inputCls}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="e.g. +92 300 1234567"
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className={inputCls}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="doctor@clinic.com"
              />
            </Field>
            <Field label="Room / cabin">
              <input
                className={inputCls}
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                placeholder="e.g. Room 1"
              />
            </Field>
            <Field label="Consultation fee (Rs.)" required>
              <input
                type="number"
                min="0"
                className={inputCls}
                value={form.fee}
                onChange={(e) => setForm({ ...form, fee: e.target.value })}
                placeholder="e.g. 1500"
                required
              />
            </Field>
          </div>

          <div>
            <p className={labelCls}>Available days</p>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((day) => {
                const active = form.days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Starts at">
              <input
                type="time"
                className={inputCls}
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </Field>
            <Field label="Ends at">
              <input
                type="time"
                className={inputCls}
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </Field>
            <Field label="Status">
              <select
                className={inputCls}
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as DoctorStatus })}
              >
                <option value="available">Available</option>
                <option value="on-leave">On leave</option>
              </select>
            </Field>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className={btnOutline} onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" className={btnPrimary}>
              {editing ? "Save Changes" : "Add Doctor"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
