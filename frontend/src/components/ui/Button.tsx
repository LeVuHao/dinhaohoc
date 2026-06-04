"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-primary-600 text-white shadow-sm hover:bg-primary-700 active:bg-primary-800",
        secondary:
          "bg-secondary-600 text-white shadow-sm hover:bg-secondary-700 active:bg-secondary-800",
        outline:
          "border-2 border-primary-600 text-primary-600 bg-transparent hover:bg-primary-50 active:bg-primary-100",
        "outline-secondary":
          "border-2 border-secondary-600 text-secondary-600 bg-transparent hover:bg-secondary-50 active:bg-secondary-100",
        ghost:
          "text-primary-600 hover:bg-primary-50 active:bg-primary-100",
        "ghost-secondary":
          "text-secondary-600 hover:bg-secondary-50 active:bg-secondary-100",
        destructive:
          "bg-error text-white shadow-sm hover:bg-red-600 active:bg-red-700",
        success:
          "bg-success text-white shadow-sm hover:bg-emerald-600 active:bg-emerald-700",
        link:
          "text-primary-600 underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4",
        lg: "h-12 px-6 text-base",
        xl: "h-14 px-8 text-lg",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
        "icon-lg": "h-12 w-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
