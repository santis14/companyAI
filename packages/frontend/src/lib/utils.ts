import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Combina clases de Tailwind (patrón shadcn/ui). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formatea un número como moneda ARS. */
export function fmtMoney(value: number | string, moneda = "ARS") {
  const n = typeof value === "string" ? Number(value) : value;
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: moneda,
    maximumFractionDigits: 2,
  }).format(isNaN(n) ? 0 : n);
}

export function fmtDate(value: string) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("es-AR");
}
