import { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "sm" | "md" | "lg";
}

const paddings = {
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export default function Card({
  padding = "md",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`bg-[#fafafa] rounded-[30px] ${paddings[padding]} ${className}`}
      style={{ boxShadow: "var(--shadow-card)" }}
      {...props}
    >
      {children}
    </div>
  );
}
