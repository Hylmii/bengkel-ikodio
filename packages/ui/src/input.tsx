import * as React from "react";
import { cn } from "./utils";

export type PropsInput = React.InputHTMLAttributes<HTMLInputElement> & {
  galat?: boolean;
};

export const Input = React.forwardRef<HTMLInputElement, PropsInput>(
  ({ className, galat, type = "text", ...sisa }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-10 w-full rounded border-tegas border-besi-300 bg-white px-3 py-2 text-sm",
        "placeholder:text-besi-400 focus-visible:outline-none focus-visible:border-karat-600",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "dark:bg-besi-800 dark:text-krem dark:border-besi-700",
        galat && "border-pertalite focus-visible:border-pertalite",
        className,
      )}
      {...sisa}
    />
  ),
);
Input.displayName = "Input";
