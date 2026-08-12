// src/lib/utils.js

import { clsx } from "clsx";  // Import clsx for conditional class merging
import { twMerge } from "tailwind-merge"; // Import tailwind-merge to merge tailwind classes

// cn function to conditionally merge classes using both clsx and tailwind-merge
export const cn = (...classes) => twMerge(clsx(classes));  // First merge with clsx, then resolve Tailwind conflicts with twMerge
