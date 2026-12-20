import React from "react";
import { cn } from "@/utils/cn";
import { Loader2 } from "lucide-react";

interface LoaderProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  className?: string;
}

export const Loader = ({ size = 24, className, ...props }: LoaderProps) => (
  <Loader2
    size={size}
    className={cn("animate-spin text-blue-600", className)}
    {...props}
  />
);
Loader.displayName = "Loader";
