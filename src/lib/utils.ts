import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function resolveUrl(url?: string): string {
  if (!url) return ''
  return url.startsWith('/') ? `${import.meta.env.BASE_URL}${url.slice(1)}` : url
}