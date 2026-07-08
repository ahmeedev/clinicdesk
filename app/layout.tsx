import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { ClinicProvider, HydrationGate } from "@/lib/store";

export const metadata: Metadata = {
  title: "ClinicDesk — Clinic & Pharmacy Manager",
  description:
    "Manage patient tokens, medicine stock, sale receipts and doctor availability.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <ClinicProvider>
          <div className="flex min-h-screen">
            <Sidebar />
            <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
              <div className="mx-auto max-w-[1600px]">
                <HydrationGate>{children}</HydrationGate>
              </div>
            </main>
          </div>
        </ClinicProvider>
      </body>
    </html>
  );
}
