'use client'

import { cn } from "@/lib/utils"
import { ReactNode } from "react"

interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
}

export function Card({ children, className, hover = true }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[24px] bg-white/80 backdrop-blur-sm p-6 shadow-clay transition-all duration-300",
        hover && "hover:shadow-clay-hover hover:-translate-y-1 cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  )
}