# ClinicDesk — Clinic & Pharmacy Manager

A modern, blue-themed Next.js frontend for running a doctor's clinic:

- **Patient Tokens** — register a patient, auto-generate a daily queue token per
  doctor, print a token slip, and track each visit through
  Waiting → In Consultation → Completed.
- **Medicine Stock** — manage inventory with categories, batch numbers, expiry
  tracking, purchase/sale prices, low-stock alerts and one-click restocking.
- **Sales & Receipts** — a point-of-sale flow that sells from stock, applies
  discounts, calculates change, and prints a grocery-style mini receipt for the
  patient. Voiding a receipt returns the quantities to stock.
- **Doctors** — manage doctor profiles, consultation fees, rooms, weekly
  availability and on-leave status.

## Tech

- [Next.js 15](https://nextjs.org) (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- [lucide-react](https://lucide.dev) icons
- Data is persisted in the browser's `localStorage` (no backend required).
  The app seeds sample doctors, medicines, tokens and a sale on first load —
  clear the `clinicdesk-data-v1` key in localStorage to reset.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Customising

Clinic name, address, phone and the receipt footer live in
[`lib/config.ts`](lib/config.ts) — edit them to match your clinic. They appear
in the sidebar and on printed token slips and receipts.
