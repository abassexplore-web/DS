import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return '—'
  return new Date(date).toLocaleString('en-CA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function daysUntil(date: Date | string | null | undefined): number | null {
  if (!date) return null
  const diff = new Date(date).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function scoreColor(score: number): string {
  if (score >= 70) return 'text-green-700 bg-green-100'
  if (score >= 40) return 'text-yellow-700 bg-yellow-100'
  return 'text-red-700 bg-red-100'
}

export function recommendationColor(rec: string): string {
  switch (rec) {
    case 'PURSUE': return 'text-green-700 bg-green-100'
    case 'REVIEW': return 'text-yellow-700 bg-yellow-100'
    case 'IGNORE': return 'text-gray-600 bg-gray-100'
    default: return 'text-gray-600 bg-gray-100'
  }
}

export function statusColor(status: string): string {
  switch (status) {
    case 'NEW': return 'text-blue-700 bg-blue-100'
    case 'REVIEWING': return 'text-yellow-700 bg-yellow-100'
    case 'PURSUING': return 'text-green-700 bg-green-100'
    case 'IGNORED': return 'text-gray-600 bg-gray-100'
    case 'ARCHIVED': return 'text-purple-700 bg-purple-100'
    case 'CLOSED': return 'text-red-700 bg-red-100'
    default: return 'text-gray-600 bg-gray-100'
  }
}
