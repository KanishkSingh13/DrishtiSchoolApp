import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formats an ISO date string (YYYY-MM-DD) or datetime string (YYYY-MM-DD HH:mm / ISO)
 * as DD/MM/YYYY (preserving optional HH:mm if present).
 */
export function formatDateDDMMYYYY(dateStr?: string | null): string {
  if (!dateStr) return ''
  const trimmed = dateStr.trim()
  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}:\d{2}))?/)
  if (match) {
    const [, year, month, day, time] = match
    return time ? `${day}/${month}/${year} ${time}` : `${day}/${month}/${year}`
  }
  return dateStr
}

/**
 * Parses a DD/MM/YYYY string into ISO YYYY-MM-DD if valid, otherwise null.
 */
export function parseDDMMYYYYToISO(displayStr: string): string | null {
  const match = displayStr.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!match) return null
  const day = Number(match[1])
  const month = Number(match[2])
  const year = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) {
    return null
  }
  const d = new Date(Date.UTC(year, month - 1, day))
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    return null
  }
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}
