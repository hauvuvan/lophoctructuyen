interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "error";
  className?: string;
}

const variants = {
  default: "bg-[#ecebe8] text-[#1c1c1c]",
  success: "bg-[#e8f5e9] text-[#2e7d32]",
  warning: "bg-[#fff3e0] text-[#e65100]",
  error: "bg-[#ffecea] text-[#c62828]",
};

export default function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-[600] ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
