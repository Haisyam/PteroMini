import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility untuk menggabungkan class names dengan Tailwind merge.
 * Menghindari konflik class Tailwind.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
