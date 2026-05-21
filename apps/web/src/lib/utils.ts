import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatAmount(amount: number, unit: string): string {
  if (unit === "kcal" || unit === "g" || unit === "mg") {
    return `${amount < 10 ? amount.toFixed(2) : amount.toFixed(1)} ${unit}`;
  }
  return `${amount.toFixed(2)} ${unit}`;
}

export function percentDv(amount: number, dv?: number | null): number | null {
  if (!dv || dv === 0) return null;
  return Math.round((amount / dv) * 100);
}

export function scaleAmount(amount: number, servingG: number, baseG = 100): number {
  return (amount * servingG) / baseG;
}
