import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function safeNextPath(next: string | null | undefined, fallback = '/dashboard') {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : fallback;
}

// Read at submit time instead of useSearchParams, so the form is part of the static HTML
export function nextPathFromUrl() {
  return safeNextPath(new URLSearchParams(window.location.search).get('next'));
}
