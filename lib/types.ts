export type Gender = "Male" | "Female" | "Other";

export type TokenStatus = "waiting" | "in-progress" | "completed" | "cancelled";

export type DoctorStatus = "available" | "on-leave";

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  phone: string;
  email: string;
  room: string;
  fee: number;
  status: DoctorStatus;
  /** Days of the week the doctor sits, e.g. ["Mon", "Tue"] */
  days: string[];
  startTime: string; // "09:00"
  endTime: string; // "17:00"
  createdAt: string; // ISO
}

export interface Token {
  id: string;
  /** Daily sequence number, per doctor */
  tokenNumber: number;
  /** Visit date as YYYY-MM-DD (local) */
  date: string;
  patientName: string;
  age: string;
  gender: Gender;
  phone: string;
  doctorId: string;
  complaint: string;
  status: TokenStatus;
  createdAt: string; // ISO
}

export interface Medicine {
  id: string;
  name: string;
  category: string;
  unit: string; // Tablet, Capsule, Syrup, Sachet...
  batchNo: string;
  expiryDate: string; // YYYY-MM-DD or ""
  purchasePrice: number;
  salePrice: number;
  stock: number;
  /** Warn when stock falls to or below this level */
  lowStockAt: number;
  createdAt: string; // ISO
}

export interface SaleItem {
  medicineId: string;
  /** Name snapshot at time of sale (survives later edits/deletes) */
  name: string;
  unit: string;
  price: number;
  quantity: number;
}

export interface Sale {
  id: string;
  receiptNo: string; // e.g. R-20260708-001
  date: string; // ISO
  customerName: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paid: number;
  change: number;
}

export interface ClinicData {
  doctors: Doctor[];
  tokens: Token[];
  medicines: Medicine[];
  sales: Sale[];
}
