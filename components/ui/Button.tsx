"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

const variants = {
  primary: "bg-[#1c1c1c] text-[#fafafa] hover:bg-black",
  secondary: "bg-[#ecebe8] text-[#1c1c1c] hover:bg-[#e0deda]",
  ghost: "bg-transparent border border-[#1c1c1c] text-[#1c1c1c] hover:bg-[#f1f1f1]",
  danger: "bg-[#ff4000] text-white hover:bg-[#e03800]",
};

const sizes = {
  sm: "text-[13px] px-4 py-2",
  md: "text-[14px] px-5 py-2.5",
  lg: "text-[16px] px-6 py-3",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", className = "", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`inline-flex items-center justify-center font-[600] rounded-full transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
