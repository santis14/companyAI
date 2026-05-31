import * as React from "react";
import { cn } from "@/lib/utils";

const COLORS: Record<string, string> = {
  pagada: "bg-green-100 text-green-800",
  parcial: "bg-amber-100 text-amber-800",
  pendiente: "bg-blue-100 text-blue-800",
  vencida: "bg-red-100 text-red-800",
};

export function Badge({
  children,
  estado,
  className,
}: {
  children: React.ReactNode;
  estado?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        estado ? COLORS[estado] ?? "bg-muted text-muted-foreground" : "bg-muted text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}
