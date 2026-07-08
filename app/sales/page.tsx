"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Minus,
  Plus,
  Printer,
  ReceiptText,
  Search,
  ShoppingCart,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import { useClinic } from "@/lib/store";
import type { Sale } from "@/lib/types";
import { fmtDate, fmtMoney, fmtTime, todayStr } from "@/lib/utils";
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
  labelCls,
} from "@/components/ui";
import { SaleReceipt } from "@/components/Printables";

interface CartLine {
  medicineId: string;
  quantity: number;
}

export default function SalesPage() {
  const { sales, medicines, recordSale, voidSale } = useClinic();

  const [query, setQuery] = useState("");
  const [range, setRange] = useState<"all" | "today">("all");

  const [saleOpen, setSaleOpen] = useState(false);
  const [receipt, setReceipt] = useState<Sale | null>(null);

  // New sale state
  const [cart, setCart] = useState<CartLine[]>([]);
  const [medQuery, setMedQuery] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [discount, setDiscount] = useState("");
  const [paid, setPaid] = useState("");

  // Support /sales?new=1 quick action from the dashboard.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("new")) {
      openSale();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const today = todayStr();
    return sales
      .filter((s) => range === "all" || s.date.slice(0, 10) === today)
      .filter(
        (s) =>
          !q ||
          s.receiptNo.toLowerCase().includes(q) ||
          s.customerName.toLowerCase().includes(q)
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [sales, query, range]);

  const today = todayStr();
  const todaySales = sales.filter((s) => s.date.slice(0, 10) === today);
  const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
  const allRevenue = sales.reduce((sum, s) => sum + s.total, 0);

  const searchResults = useMemo(() => {
    const q = medQuery.trim().toLowerCase();
    return medicines
      .filter((m) => !q || m.name.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [medicines, medQuery]);

  const cartDetails = cart
    .map((line) => {
      const med = medicines.find((m) => m.id === line.medicineId);
      return med ? { ...line, med } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = cartDetails.reduce(
    (sum, { med, quantity }) => sum + med.salePrice * quantity,
    0
  );
  const discountNum = Math.min(Math.max(0, Number(discount) || 0), subtotal);
  const total = subtotal - discountNum;
  const paidNum = Number(paid) || 0;
  const change = paidNum > total ? paidNum - total : 0;

  function openSale() {
    setCart([]);
    setMedQuery("");
    setCustomerName("");
    setDiscount("");
    setPaid("");
    setSaleOpen(true);
  }

  function addToCart(medicineId: string) {
    const med = medicines.find((m) => m.id === medicineId);
    if (!med || med.stock === 0) return;
    setCart((prev) => {
      const existing = prev.find((l) => l.medicineId === medicineId);
      if (existing) {
        return prev.map((l) =>
          l.medicineId === medicineId
            ? { ...l, quantity: Math.min(l.quantity + 1, med.stock) }
            : l
        );
      }
      return [...prev, { medicineId, quantity: 1 }];
    });
  }

  function setQty(medicineId: string, quantity: number) {
    const med = medicines.find((m) => m.id === medicineId);
    if (!med) return;
    const qty = Math.min(Math.max(1, quantity), med.stock);
    setCart((prev) =>
      prev.map((l) => (l.medicineId === medicineId ? { ...l, quantity: qty } : l))
    );
  }

  function removeLine(medicineId: string) {
    setCart((prev) => prev.filter((l) => l.medicineId !== medicineId));
  }

  function completeSale() {
    try {
      const sale = recordSale({
        customerName,
        items: cart,
        discount: discountNum,
        paid: paidNum,
      });
      setSaleOpen(false);
      setReceipt(sale);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not complete the sale.");
    }
  }

  function handleVoid(sale: Sale) {
    if (
      confirm(
        `Void receipt ${sale.receiptNo}? Sold quantities will be returned to stock.`
      )
    ) {
      voidSale(sale.id);
    }
  }

  return (
    <>
      <PageHeader
        title="Sales & Receipts"
        subtitle="Record medicine sales and print customer receipts"
        actions={
          <button type="button" className={btnPrimary} onClick={openSale}>
            <ShoppingCart className="h-4 w-4" /> New Sale
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Today's Revenue"
          value={fmtMoney(todayRevenue)}
          sub={`${todaySales.length} receipt${todaySales.length === 1 ? "" : "s"} today`}
          icon={TrendingUp}
          tone="green"
        />
        <StatCard
          label="All-time Revenue"
          value={fmtMoney(allRevenue)}
          icon={ReceiptText}
          tone="blue"
        />
        <StatCard label="Total Receipts" value={sales.length} icon={ReceiptText} tone="slate" />
      </div>

      <div className={`${cardCls} mb-5 mt-6 flex flex-wrap items-center gap-3 p-4`}>
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className={`${inputCls} pl-9`}
            placeholder="Search receipt # or customer…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className={`${inputBase} w-auto`}
          value={range}
          onChange={(e) => setRange(e.target.value as "all" | "today")}
        >
          <option value="all">All time</option>
          <option value="today">Today only</option>
        </select>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title={sales.length === 0 ? "No sales recorded yet" : "No receipts match"}
            hint={
              sales.length === 0
                ? 'Click "New Sale" to sell medicines and print a receipt.'
                : "Try a different search or time range."
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3 font-semibold">Receipt #</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 text-right font-semibold">Items</th>
                  <th className="px-5 py-3 text-right font-semibold">Total</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s) => (
                  <tr key={s.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <span className="font-mono text-sm font-semibold text-blue-700">
                        {s.receiptNo}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {fmtDate(s.date)}
                      <span className="ml-1.5 text-xs text-slate-400">{fmtTime(s.date)}</span>
                    </td>
                    <td className="px-5 py-3 text-slate-900">
                      {s.customerName || <span className="text-slate-400">Walk-in</span>}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Badge tone="slate">
                        {s.items.reduce((n, it) => n + it.quantity, 0)} items
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-900">
                      {fmtMoney(s.total)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          className={iconBtn}
                          title="View / print receipt"
                          onClick={() => setReceipt(s)}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className={`${iconBtn} hover:bg-red-50 hover:text-red-600`}
                          title="Void receipt (restores stock)"
                          onClick={() => handleVoid(s)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New sale modal */}
      <Modal
        open={saleOpen}
        onClose={() => setSaleOpen(false)}
        title="New Sale"
        width="max-w-6xl"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Medicine picker */}
          <div className="lg:col-span-3">
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className={`${inputCls} pl-9`}
                placeholder="Search medicines…"
                value={medQuery}
                onChange={(e) => setMedQuery(e.target.value)}
                autoFocus
              />
            </div>
            <div className="max-h-96 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2">
              {searchResults.length === 0 && (
                <p className="px-3 py-8 text-center text-sm text-slate-400">
                  No medicines found.
                </p>
              )}
              {searchResults.map((m) => {
                const out = m.stock === 0;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={out}
                    onClick={() => addToCart(m.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      out
                        ? "cursor-not-allowed opacity-45"
                        : "hover:bg-blue-50/70 active:bg-blue-100"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{m.name}</p>
                      <p className="text-xs text-slate-500">
                        {fmtMoney(m.salePrice)} / {m.unit}
                      </p>
                    </div>
                    <Badge tone={out ? "red" : m.stock <= m.lowStockAt ? "amber" : "green"}>
                      {out ? "Out" : `${m.stock} in stock`}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cart */}
          <div className="lg:col-span-2">
            <p className={labelCls}>
              Cart ({cartDetails.reduce((n, l) => n + l.quantity, 0)} items)
            </p>
            <div className="rounded-xl border border-slate-200">
              <div className="max-h-60 overflow-y-auto p-2">
                {cartDetails.length === 0 ? (
                  <p className="px-3 py-6 text-center text-sm text-slate-400">
                    Click a medicine to add it.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {cartDetails.map(({ med, quantity }) => (
                      <li
                        key={med.id}
                        className="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {med.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {fmtMoney(med.salePrice)} × {quantity} ={" "}
                            <span className="font-medium text-slate-700">
                              {fmtMoney(med.salePrice * quantity)}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
                            onClick={() => setQty(med.id, quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-sm font-semibold">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                            onClick={() => setQty(med.id, quantity + 1)}
                            disabled={quantity >= med.stock}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            className="ml-1 flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
                            onClick={() => removeLine(med.id)}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-3 border-t border-slate-200 p-3">
                <Field label="Customer name (optional)">
                  <input
                    className={inputCls}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Walk-in customer"
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Discount (Rs.)">
                    <input
                      type="number"
                      min="0"
                      className={inputCls}
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      placeholder="0"
                    />
                  </Field>
                  <Field label="Cash received">
                    <input
                      type="number"
                      min="0"
                      className={inputCls}
                      value={paid}
                      onChange={(e) => setPaid(e.target.value)}
                      placeholder={total > 0 ? String(total) : "0"}
                    />
                  </Field>
                </div>
                <div className="space-y-1 rounded-lg bg-blue-50/60 px-3 py-2.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>{fmtMoney(subtotal)}</span>
                  </div>
                  {discountNum > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Discount</span>
                      <span>-{fmtMoney(discountNum)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-blue-900">
                    <span>Total</span>
                    <span>{fmtMoney(total)}</span>
                  </div>
                  {paidNum > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Change</span>
                      <span>{fmtMoney(change)}</span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className={`${btnPrimary} w-full`}
                  disabled={cartDetails.length === 0 || (paidNum > 0 && paidNum < total)}
                  onClick={completeSale}
                >
                  <ReceiptText className="h-4 w-4" /> Complete Sale & Get Receipt
                </button>
                {paidNum > 0 && paidNum < total && (
                  <p className="text-center text-xs font-medium text-red-600">
                    Cash received is less than the total.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Receipt modal */}
      <Modal
        open={receipt !== null}
        onClose={() => setReceipt(null)}
        title={receipt ? `Receipt ${receipt.receiptNo}` : "Receipt"}
        width="max-w-sm"
        footer={
          <>
            <button type="button" className={btnOutline} onClick={() => setReceipt(null)}>
              Close
            </button>
            <button type="button" className={btnPrimary} onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print Receipt
            </button>
          </>
        }
      >
        {receipt && (
          <div id="print-area" className="rounded-xl border border-dashed border-slate-300">
            <SaleReceipt sale={receipt} />
          </div>
        )}
      </Modal>
    </>
  );
}
