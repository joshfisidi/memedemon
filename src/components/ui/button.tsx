import * as React from "react"
import { cn } from "@/lib/utils"

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "secondary" | "ghost"
}

export function Button({ className, variant = "default", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400/50 disabled:pointer-events-none disabled:opacity-50",
        variant === "default" && "bg-cyan-400 text-slate-950 hover:bg-cyan-300",
        variant === "secondary" && "bg-white/6 text-white hover:bg-white/10 border border-white/10",
        variant === "ghost" && "bg-transparent text-slate-300 hover:bg-white/6 hover:text-white",
        className,
      )}
      {...props}
    />
  )
}
