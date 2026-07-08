"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Boxes,
  PackagePlus,
  Pencil,
  Pill,
  Plus,
  Search,
  Trash2,
  Wallet,
} from "lucide-react";
import { useClinic } from "@/lib/store";
import type { Medicine } from "@/lib/types";
import { daysUntil, fmtDate, fmtMoney } from "@/lib/utils";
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
  inputBase,
  inputCls,
} from "@/components/ui";

interface MedicineForm {
  name: string;
  category: string;
  unit: string;
  batchNo: string;
  expiryDate: string;
  purchasePrice: string;
  salePrice: string;
  stock: string;
  lowStockAt: string;
}

const EMPTY_FORM: MedicineForm = {
  name: "",
  category: "",
  unit: "Tablet",
  batchNo: "",
  expiryDate: "",
  purchasePrice: "",
  salePrice: "",
  stock: "",
  lowStockAt: "10",
};

const UNITS = ["Tablet", "Capsule", "Syrup", "Bottle", "Sachet", "Inhaler", "Injection", "Tube", "Drops", "Other"];

type StockFilter = "all" | "low" | "out";

export default function MedicinesPage() {
  const { medicines, addMedicine, updateMedicine, deleteMedicine, restockMedicine } =
    useClinic();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Medicine | null>(null);
  const [form, setForm] = useState<MedicineForm>(EMPTY_FORM);

  const [restocking, setRestocking] = useState<Medicine | null>(null);
  const [restockQty, setRestockQty] = useState("");

  const categories = useMemo(
    () => Array.from(new Set(medicines.map((m) => m.category).filter(Boolean))).sort(),
    [medicines]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines
      .filter((m) => !q || m.name.toLowerCase().includes(q) || m.batchNo.toLowerCase().includes(q))
      .filter((m) => category === "all" || m.category === category)
      .filter((m) => {
        if (stockFilter === "low") return m.stock > 0 && m.stock <= m.lowStockAt;
        if (stockFilter === "out") return m.stock === 0;
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [medicines, query, category, stockFilter]);

  const lowCount = medicines.filter((m) => m.stock > 0 && m.stock <= m.lowStockAt).length;
  const outCount = medicines.filter((m) => m.stock === 0).length;
  const stockValue = medicines.reduce((sum, m) => sum + m.stock * m.purchasePrice, 0);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEdit(m: Medicine) {
    setEditing(m);
    setForm({
      name: m.name,
      category: m.category,
      unit: m.unit,
      batchNo: m.batchNo,
      expiryDate: m.expiryDate,
      purchasePrice: String(m.purchasePrice),
      salePrice: String(m.salePrice),
      stock: String(m.stock),
      lowStockAt: String(m.lowStockAt),
    });
    setFormOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      category: form.category.trim() || "General",
      unit: form.unit,
      batchNo: form.batchNo.trim(),
      expiryDate: form.expiryDate,
      purchasePrice: Math.max(0, Number(form.purchasePrice) || 0),
      salePrice: Math.max(0, Number(form.salePrice) || 0),
      stock: Math.max(0, Math.floor(Number(form.stock) || 0)),
      lowStockAt: Math.max(0, Math.floor(Number(form.lowStockAt) || 0)),
    };
    if (!payload.name) return;
    if (editing) updateMedicine(editing.id, payload);
    else addMedicine(payload);
    setFormOpen(false);
  }

  function handleDelete(m: Medicine) {
    if (confirm(`Delete "${m.name}" from stock? Past receipts keep their records.`)) {
      deleteMedicine(m.id);
    }
  }

  function handleRestock(e: FormEvent) {
    e.preventDefault();
    const qty = Math.floor(Number(restockQty));
    if (restocking && qty > 0) {
      restockMedicine(restocking.id, qty);
      setRestocking(null);
      setRestockQty("");
    }
  }

  return (
    <>
      <PageHeader
        title="Medicine Stock"
        subtitle="Track inventory, prices, batches and expiry"
        actions={
          <button type="button" className={btnPrimary} onClick={openCreate}>
            <Plus className="h-4 w-4" /> Add Medicine
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Medicines" value={medicines.length} icon={Pill} tone="blue" />
        <StatCard
          label="Stock Value (cost)"
          value={fmtMoney(stockValue)}
          icon={Wallet}
          tone="green"
        />
        <StatCard
          label="Low Stock"
          value={lowCount}
          sub="at or below reorder level"
          icon={AlertTriangle}
          tone={lowCount > 0 ? "amber" : "green"}
        />
        <StatCard
          label="Out of Stock"
          value={outCount}
          icon={Boxes}
          tone={outCount > 0 ? "red" : "green"}
        />
      </div>

      <div className={`${cardCls} mb-5 mt-6 flex flex-wrap items-center gap-3 p-4`}>
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className={`${inputCls} pl-9`}
            placeholder="Search by name or batch no…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className={`${inputBase} w-auto`}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          className={`${inputBase} w-auto`}
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as StockFilter)}
        >
          <option value="all">All stock levels</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={Pill}
            title={medicines.length === 0 ? "No medicines yet" : "Nothing matches your filters"}
            hint={
              medicines.length === 0
                ? 'Click "Add Medicine" to build your inventory.'
                : "Try a different search or filter."
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3 font-semibold">Medicine</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Batch / Expiry</th>
                  <th className="px-5 py-3 text-right font-semibold">Cost</th>
                  <th className="px-5 py-3 text-right font-semibold">Sale Price</th>
                  <th className="px-5 py-3 text-right font-semibold">Stock</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((m) => {
                  const expiresIn = daysUntil(m.expiryDate);
                  const expired = expiresIn < 0;
                  const expiringSoon = !expired && expiresIn <= 90;
                  return (
                    <tr key={m.id} className="transition-colors hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900">{m.name}</p>
                        <p className="text-xs text-slate-500">per {m.unit}</p>
                      </td>
                      <td className="px-5 py-3">
                        <Badge tone="slate">{m.category}</Badge>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-slate-600">{m.batchNo || "—"}</p>
                        {m.expiryDate ? (
                          <p
                            className={`text-xs ${
                              expired
                                ? "font-semibold text-red-600"
                                : expiringSoon
                                  ? "font-medium text-amber-600"
                                  : "text-slate-500"
                            }`}
                          >
                            {expired ? "Expired " : "Exp "}
                            {fmtDate(m.expiryDate)}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400">No expiry set</p>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600">
                        {fmtMoney(m.purchasePrice)}
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-slate-900">
                        {fmtMoney(m.salePrice)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <span className="font-semibold text-slate-900">{m.stock}</span>
                          {m.stock === 0 ? (
                            <Badge tone="red">Out</Badge>
                          ) : m.stock <= m.lowStockAt ? (
                            <Badge tone="amber">Low</Badge>
                          ) : (
                            <Badge tone="green">OK</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            className={`${iconBtn} hover:bg-blue-50 hover:text-blue-600`}
                            title="Restock"
                            onClick={() => {
                              setRestocking(m);
                              setRestockQty("");
                            }}
                          >
                            <PackagePlus className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            className={iconBtn}
                            title="Edit"
                            onClick={() => openEdit(m)}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            className={`${iconBtn} hover:bg-red-50 hover:text-red-600`}
                            title="Delete"
                            onClick={() => handleDelete(m)}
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

      {/* Add / edit modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Add Medicine"}
        width="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Medicine name" required className="sm:col-span-2 lg:col-span-3">
              <input
                className={inputCls}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Panadol 500mg"
                required
                autoFocus
              />
            </Field>
            <Field label="Category">
              <input
                className={inputCls}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="e.g. Pain Relief"
                list="medicine-categories"
              />
              <datalist id="medicine-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field label="Unit">
              <select
                className={inputCls}
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
              >
                {UNITS.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </Field>
            <Field label="Batch no.">
              <input
                className={inputCls}
                value={form.batchNo}
                onChange={(e) => setForm({ ...form, batchNo: e.target.value })}
                placeholder="e.g. PB-4821"
              />
            </Field>
            <Field label="Expiry date">
              <input
                type="date"
                className={inputCls}
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
              />
            </Field>
            <Field label="Purchase price (per unit)">
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                value={form.purchasePrice}
                onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
                placeholder="0.00"
              />
            </Field>
            <Field label="Sale price (per unit)" required>
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                value={form.salePrice}
                onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
                placeholder="0.00"
                required
              />
            </Field>
            <Field label="Current stock" required>
              <input
                type="number"
                min="0"
                className={inputCls}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="0"
                required
              />
            </Field>
            <Field label="Low stock alert at">
              <input
                type="number"
                min="0"
                className={inputCls}
                value={form.lowStockAt}
                onChange={(e) => setForm({ ...form, lowStockAt: e.target.value })}
                placeholder="10"
              />
            </Field>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className={btnOutline} onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" className={btnPrimary}>
              {editing ? "Save Changes" : "Add Medicine"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Restock modal */}
      <Modal
        open={restocking !== null}
        onClose={() => setRestocking(null)}
        title={restocking ? `Restock ${restocking.name}` : "Restock"}
        width="max-w-md"
      >
        <form onSubmit={handleRestock} className="space-y-4">
          <p className="text-sm text-slate-500">
            Current stock:{" "}
            <span className="font-semibold text-slate-900">{restocking?.stock ?? 0}</span>{" "}
            {restocking?.unit}(s)
          </p>
          <Field label="Quantity to add" required>
            <input
              type="number"
              min="1"
              className={inputCls}
              value={restockQty}
              onChange={(e) => setRestockQty(e.target.value)}
              placeholder="e.g. 100"
              required
              autoFocus
            />
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className={btnOutline} onClick={() => setRestocking(null)}>
              Cancel
            </button>
            <button type="submit" className={btnPrimary}>
              <PackagePlus className="h-4 w-4" /> Add Stock
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
