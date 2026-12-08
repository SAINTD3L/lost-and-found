import { CATEGORIES } from '../config'

// Get the label + icon for a category value
export function getCategory(value) {
  return CATEGORIES.find((c) => c.value === value) || CATEGORIES[CATEGORIES.length - 1]
}

// "5m ago", "3h ago", "2d ago", or a date
export function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(dateString).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

// "8 December 2026"
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// 08031234567 -> https://wa.me/2348031234567
export function whatsappLink(phone) {
  let digits = (phone || '').replace(/\D/g, '')
  if (digits.startsWith('0')) digits = '234' + digits.slice(1)
  return `https://wa.me/${digits}`
}