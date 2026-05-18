import { clsx } from "clsx";
import { tv } from "tailwind-variants";
import { twMerge } from "tailwind-merge";


export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
