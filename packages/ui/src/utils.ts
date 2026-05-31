import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Penggabung className aman: clsx untuk conditional, tailwind-merge untuk
// menghilangkan konflik utility (mis. "px-2 px-4" -> "px-4").
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
