"use client";

import { CLINIC } from "@/lib/config";
import type { Doctor, Sale, Token } from "@/lib/types";
import { fmtAmount, fmtDate, fmtTime } from "@/lib/utils";

function Dashed() {
  return <div className="my-2 border-t border-dashed border-slate-400" />;
}

function Row({ left, right, bold }: { left: string; right: string; bold?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 ${bold ? "font-bold" : ""}`}>
      <span className="min-w-0 truncate">{left}</span>
      <span className="shrink-0">{right}</span>
    </div>
  );
}

function ReceiptHeader() {
  return (
    <div className="text-center">
      <p className="text-sm font-bold uppercase tracking-wide">{CLINIC.name}</p>
      <p>{CLINIC.address}</p>
      <p>Ph: {CLINIC.phone}</p>
    </div>
  );
}

/**
 * Grocery-style mini receipt for a medicine sale.
 * Wrap in an element with id="print-area" to print it alone.
 */
export function SaleReceipt({ sale }: { sale: Sale }) {
  const itemCount = sale.items.reduce((sum, it) => sum + it.quantity, 0);
  return (
    <div className="mx-auto w-[300px] bg-white p-4 font-mono text-[12px] leading-relaxed text-slate-900">
      <ReceiptHeader />
      <Dashed />
      <Row left="Receipt #" right={sale.receiptNo} />
      <Row left="Date" right={`${fmtDate(sale.date)} ${fmtTime(sale.date)}`} />
      {sale.customerName && <Row left="Customer" right={sale.customerName} />}
      <Dashed />
      <div className="space-y-1.5">
        {sale.items.map((it, i) => (
          <div key={i}>
            <p className="truncate">{it.name}</p>
            <Row
              left={`  ${it.quantity} ${it.unit} x ${fmtAmount(it.price)}`}
              right={fmtAmount(it.price * it.quantity)}
            />
          </div>
        ))}
      </div>
      <Dashed />
      <Row left={`Subtotal (${itemCount} items)`} right={fmtAmount(sale.subtotal)} />
      {sale.discount > 0 && <Row left="Discount" right={`-${fmtAmount(sale.discount)}`} />}
      <div className="my-1.5 border-t border-slate-400" />
      <div className="flex items-baseline justify-between text-sm font-bold">
        <span>TOTAL</span>
        <span>Rs. {fmtAmount(sale.total)}</span>
      </div>
      <div className="my-1.5 border-t border-slate-400" />
      <Row left="Cash" right={fmtAmount(sale.paid)} />
      <Row left="Change" right={fmtAmount(sale.change)} />
      <Dashed />
      <div className="text-center">
        <p>{CLINIC.receiptFooter}</p>
        <p className="mt-1">* * *</p>
      </div>
    </div>
  );
}

/** Printable queue token slip handed to the patient. */
export function TokenSlip({ token, doctor }: { token: Token; doctor?: Doctor }) {
  return (
    <div className="mx-auto w-[300px] bg-white p-4 font-mono text-[12px] leading-relaxed text-slate-900">
      <ReceiptHeader />
      <Dashed />
      <p className="text-center font-bold uppercase tracking-widest">Patient Token</p>
      <p className="my-1 text-center text-5xl font-bold tracking-tight">
        {String(token.tokenNumber).padStart(2, "0")}
      </p>
      {doctor && (
        <p className="text-center">
          {doctor.name} — {doctor.specialization}
          {doctor.room ? ` (${doctor.room})` : ""}
        </p>
      )}
      <Dashed />
      <Row left="Patient" right={token.patientName} />
      {token.age && <Row left="Age / Gender" right={`${token.age} / ${token.gender}`} />}
      {token.phone && <Row left="Phone" right={token.phone} />}
      <Row left="Date" right={fmtDate(token.date)} />
      <Row left="Issued at" right={fmtTime(token.createdAt)} />
      {doctor && <Row left="Consult fee" right={`Rs. ${fmtAmount(doctor.fee)}`} />}
      <Dashed />
      <p className="text-center">Please wait for your number to be called.</p>
      <p className="mt-1 text-center">* * *</p>
    </div>
  );
}
