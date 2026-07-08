"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  ClinicData,
  Doctor,
  Medicine,
  Sale,
  SaleItem,
  Token,
} from "./types";
import { todayStr, uid } from "./utils";

const STORAGE_KEY = "clinicdesk-data-v1";

function isoAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

function seedData(): ClinicData {
  const now = new Date().toISOString();
  const today = todayStr();

  const doctors: Doctor[] = [
    {
      id: "doc-1",
      name: "Dr. Ayesha Khan",
      specialization: "General Physician",
      qualification: "MBBS, FCPS (Medicine)",
      phone: "+92 300 1112233",
      email: "ayesha.khan@clinicdesk.pk",
      room: "Room 1",
      fee: 1500,
      status: "available",
      days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      startTime: "09:00",
      endTime: "17:00",
      createdAt: now,
    },
    {
      id: "doc-2",
      name: "Dr. Bilal Ahmed",
      specialization: "Pediatrician",
      qualification: "MBBS, DCH",
      phone: "+92 301 4455667",
      email: "bilal.ahmed@clinicdesk.pk",
      room: "Room 2",
      fee: 1200,
      status: "available",
      days: ["Mon", "Wed", "Fri", "Sat"],
      startTime: "10:00",
      endTime: "14:00",
      createdAt: now,
    },
    {
      id: "doc-3",
      name: "Dr. Sana Malik",
      specialization: "Dermatologist",
      qualification: "MBBS, FCPS (Dermatology)",
      phone: "+92 333 7788990",
      email: "sana.malik@clinicdesk.pk",
      room: "Room 3",
      fee: 2000,
      status: "on-leave",
      days: ["Tue", "Thu", "Sat"],
      startTime: "15:00",
      endTime: "20:00",
      createdAt: now,
    },
  ];

  const tokens: Token[] = [
    {
      id: "tok-1",
      tokenNumber: 1,
      date: today,
      patientName: "Imran Siddiqui",
      age: "42",
      gender: "Male",
      phone: "+92 321 5550001",
      doctorId: "doc-1",
      complaint: "Fever and body aches for 3 days",
      status: "completed",
      createdAt: isoAgo(160),
    },
    {
      id: "tok-2",
      tokenNumber: 2,
      date: today,
      patientName: "Nadia Hussain",
      age: "29",
      gender: "Female",
      phone: "+92 322 5550002",
      doctorId: "doc-1",
      complaint: "Persistent cough",
      status: "in-progress",
      createdAt: isoAgo(75),
    },
    {
      id: "tok-3",
      tokenNumber: 3,
      date: today,
      patientName: "Rashid Mehmood",
      age: "55",
      gender: "Male",
      phone: "+92 345 5550003",
      doctorId: "doc-1",
      complaint: "Blood pressure follow-up",
      status: "waiting",
      createdAt: isoAgo(30),
    },
    {
      id: "tok-4",
      tokenNumber: 1,
      date: today,
      patientName: "Zoya Ali",
      age: "6",
      gender: "Female",
      phone: "+92 331 5550004",
      doctorId: "doc-2",
      complaint: "Seasonal flu",
      status: "waiting",
      createdAt: isoAgo(20),
    },
  ];

  const medicines: Medicine[] = [
    {
      id: "med-1",
      name: "Panadol 500mg",
      category: "Pain Relief",
      unit: "Tablet",
      batchNo: "PB-4821",
      expiryDate: "2027-04-30",
      purchasePrice: 2.2,
      salePrice: 3,
      stock: 240,
      lowStockAt: 50,
      createdAt: now,
    },
    {
      id: "med-2",
      name: "Augmentin 625mg",
      category: "Antibiotic",
      unit: "Tablet",
      batchNo: "AG-1190",
      expiryDate: "2026-12-31",
      purchasePrice: 48,
      salePrice: 57,
      stock: 84,
      lowStockAt: 30,
      createdAt: now,
    },
    {
      id: "med-3",
      name: "Brufen Syrup 120ml",
      category: "Pain Relief",
      unit: "Bottle",
      batchNo: "BR-3307",
      expiryDate: "2026-09-15",
      purchasePrice: 95,
      salePrice: 118,
      stock: 12,
      lowStockAt: 15,
      createdAt: now,
    },
    {
      id: "med-4",
      name: "Amoxil 250mg",
      category: "Antibiotic",
      unit: "Capsule",
      batchNo: "AX-2210",
      expiryDate: "2027-01-31",
      purchasePrice: 9,
      salePrice: 12,
      stock: 160,
      lowStockAt: 40,
      createdAt: now,
    },
    {
      id: "med-5",
      name: "ORS Sachet",
      category: "Rehydration",
      unit: "Sachet",
      batchNo: "OR-8874",
      expiryDate: "2028-02-28",
      purchasePrice: 18,
      salePrice: 25,
      stock: 95,
      lowStockAt: 25,
      createdAt: now,
    },
    {
      id: "med-6",
      name: "Ventolin Inhaler",
      category: "Respiratory",
      unit: "Inhaler",
      batchNo: "VT-0092",
      expiryDate: "2026-08-31",
      purchasePrice: 320,
      salePrice: 380,
      stock: 6,
      lowStockAt: 8,
      createdAt: now,
    },
    {
      id: "med-7",
      name: "Cetirizine 10mg",
      category: "Antihistamine",
      unit: "Tablet",
      batchNo: "CT-5641",
      expiryDate: "2027-06-30",
      purchasePrice: 3.5,
      salePrice: 5,
      stock: 300,
      lowStockAt: 60,
      createdAt: now,
    },
    {
      id: "med-8",
      name: "Omeprazole 20mg",
      category: "Gastric",
      unit: "Capsule",
      batchNo: "OM-7712",
      expiryDate: "2026-07-20",
      purchasePrice: 7,
      salePrice: 10,
      stock: 0,
      lowStockAt: 30,
      createdAt: now,
    },
    {
      id: "med-9",
      name: "Vitamin C 500mg",
      category: "Supplement",
      unit: "Tablet",
      batchNo: "VC-1450",
      expiryDate: "2027-11-30",
      purchasePrice: 4,
      salePrice: 6,
      stock: 180,
      lowStockAt: 40,
      createdAt: now,
    },
    {
      id: "med-10",
      name: "Disprin 300mg",
      category: "Pain Relief",
      unit: "Tablet",
      batchNo: "DS-9034",
      expiryDate: "2027-03-31",
      purchasePrice: 1.8,
      salePrice: 2.5,
      stock: 210,
      lowStockAt: 50,
      createdAt: now,
    },
  ];

  const sales: Sale[] = [
    {
      id: "sale-1",
      receiptNo: `R-${today.replaceAll("-", "")}-001`,
      date: isoAgo(90),
      customerName: "Imran Siddiqui",
      items: [
        { medicineId: "med-1", name: "Panadol 500mg", unit: "Tablet", price: 3, quantity: 10 },
        { medicineId: "med-5", name: "ORS Sachet", unit: "Sachet", price: 25, quantity: 3 },
        { medicineId: "med-7", name: "Cetirizine 10mg", unit: "Tablet", price: 5, quantity: 5 },
      ],
      subtotal: 130,
      discount: 10,
      total: 120,
      paid: 500,
      change: 380,
    },
  ];

  return { doctors, tokens, medicines, sales };
}

export interface NewTokenInput {
  patientName: string;
  age: string;
  gender: Token["gender"];
  phone: string;
  doctorId: string;
  complaint: string;
}

export interface NewSaleInput {
  customerName: string;
  items: { medicineId: string; quantity: number }[];
  discount: number;
  /** Cash received; 0 / omitted = exact amount */
  paid: number;
}

interface ClinicContextValue extends ClinicData {
  hydrated: boolean;
  // Doctors
  addDoctor(input: Omit<Doctor, "id" | "createdAt">): void;
  updateDoctor(id: string, patch: Partial<Doctor>): void;
  deleteDoctor(id: string): void;
  // Tokens
  addToken(input: NewTokenInput): Token;
  updateToken(id: string, patch: Partial<Token>): void;
  deleteToken(id: string): void;
  // Medicines
  addMedicine(input: Omit<Medicine, "id" | "createdAt">): void;
  updateMedicine(id: string, patch: Partial<Medicine>): void;
  deleteMedicine(id: string): void;
  restockMedicine(id: string, quantity: number): void;
  // Sales
  recordSale(input: NewSaleInput): Sale;
  voidSale(id: string): void;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

const EMPTY: ClinicData = { doctors: [], tokens: [], medicines: [], sales: [] };

export function ClinicProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ClinicData>(EMPTY);
  const [hydrated, setHydrated] = useState(false);
  const dataRef = useRef(data);

  useEffect(() => {
    let initial: ClinicData | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) initial = JSON.parse(raw) as ClinicData;
    } catch {
      initial = null;
    }
    if (!initial) initial = seedData();
    dataRef.current = initial;
    setData(initial);
    setHydrated(true);
  }, []);

  function commit(next: ClinicData) {
    dataRef.current = next;
    setData(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage full / unavailable — keep working in memory
    }
  }

  const value: ClinicContextValue = {
    ...data,
    hydrated,

    addDoctor(input) {
      const cur = dataRef.current;
      const doctor: Doctor = { ...input, id: uid(), createdAt: new Date().toISOString() };
      commit({ ...cur, doctors: [...cur.doctors, doctor] });
    },

    updateDoctor(id, patch) {
      const cur = dataRef.current;
      commit({
        ...cur,
        doctors: cur.doctors.map((d) => (d.id === id ? { ...d, ...patch, id } : d)),
      });
    },

    deleteDoctor(id) {
      const cur = dataRef.current;
      commit({ ...cur, doctors: cur.doctors.filter((d) => d.id !== id) });
    },

    addToken(input) {
      const cur = dataRef.current;
      const date = todayStr();
      const lastNumber = cur.tokens
        .filter((t) => t.date === date && t.doctorId === input.doctorId)
        .reduce((max, t) => Math.max(max, t.tokenNumber), 0);
      const token: Token = {
        ...input,
        id: uid(),
        tokenNumber: lastNumber + 1,
        date,
        status: "waiting",
        createdAt: new Date().toISOString(),
      };
      commit({ ...cur, tokens: [...cur.tokens, token] });
      return token;
    },

    updateToken(id, patch) {
      const cur = dataRef.current;
      commit({
        ...cur,
        tokens: cur.tokens.map((t) => (t.id === id ? { ...t, ...patch, id } : t)),
      });
    },

    deleteToken(id) {
      const cur = dataRef.current;
      commit({ ...cur, tokens: cur.tokens.filter((t) => t.id !== id) });
    },

    addMedicine(input) {
      const cur = dataRef.current;
      const medicine: Medicine = { ...input, id: uid(), createdAt: new Date().toISOString() };
      commit({ ...cur, medicines: [...cur.medicines, medicine] });
    },

    updateMedicine(id, patch) {
      const cur = dataRef.current;
      commit({
        ...cur,
        medicines: cur.medicines.map((m) => (m.id === id ? { ...m, ...patch, id } : m)),
      });
    },

    deleteMedicine(id) {
      const cur = dataRef.current;
      commit({ ...cur, medicines: cur.medicines.filter((m) => m.id !== id) });
    },

    restockMedicine(id, quantity) {
      const cur = dataRef.current;
      commit({
        ...cur,
        medicines: cur.medicines.map((m) =>
          m.id === id ? { ...m, stock: Math.max(0, m.stock + quantity) } : m
        ),
      });
    },

    recordSale(input) {
      const cur = dataRef.current;
      const items: SaleItem[] = input.items.map(({ medicineId, quantity }) => {
        const med = cur.medicines.find((m) => m.id === medicineId);
        if (!med) throw new Error("A medicine in the cart no longer exists.");
        if (quantity < 1) throw new Error(`Invalid quantity for ${med.name}.`);
        if (quantity > med.stock) {
          throw new Error(`Only ${med.stock} in stock for ${med.name}.`);
        }
        return {
          medicineId,
          name: med.name,
          unit: med.unit,
          price: med.salePrice,
          quantity,
        };
      });
      if (items.length === 0) throw new Error("Cart is empty.");

      const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
      const discount = Math.min(Math.max(0, input.discount), subtotal);
      const total = subtotal - discount;
      const paid = input.paid > 0 ? input.paid : total;
      if (paid < total) throw new Error("Amount received is less than the total.");

      const ymd = todayStr().replaceAll("-", "");
      const seq =
        cur.sales.filter((s) => s.receiptNo.startsWith(`R-${ymd}-`)).length + 1;

      const sale: Sale = {
        id: uid(),
        receiptNo: `R-${ymd}-${String(seq).padStart(3, "0")}`,
        date: new Date().toISOString(),
        customerName: input.customerName.trim(),
        items,
        subtotal,
        discount,
        total,
        paid,
        change: paid - total,
      };

      const medicines = cur.medicines.map((m) => {
        const sold = items.find((it) => it.medicineId === m.id);
        return sold ? { ...m, stock: m.stock - sold.quantity } : m;
      });

      commit({ ...cur, medicines, sales: [...cur.sales, sale] });
      return sale;
    },

    voidSale(id) {
      const cur = dataRef.current;
      const sale = cur.sales.find((s) => s.id === id);
      if (!sale) return;
      const medicines = cur.medicines.map((m) => {
        const item = sale.items.find((it) => it.medicineId === m.id);
        return item ? { ...m, stock: m.stock + item.quantity } : m;
      });
      commit({ ...cur, medicines, sales: cur.sales.filter((s) => s.id !== id) });
    },
  };

  return <ClinicContext.Provider value={value}>{children}</ClinicContext.Provider>;
}

export function useClinic(): ClinicContextValue {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error("useClinic must be used inside <ClinicProvider>");
  return ctx;
}

/** Renders children only after localStorage has been read, avoiding hydration mismatches. */
export function HydrationGate({ children }: { children: ReactNode }) {
  const { hydrated } = useClinic();
  if (!hydrated) {
    return (
      <div className="flex items-center justify-center py-40">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600" />
      </div>
    );
  }
  return <>{children}</>;
}
