import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-[13px] font-[600] text-[#1c1c1c]">{label}</label>
        )}
        <input
          ref={ref}
          className={`w-full px-4 py-2.5 text-[14px] text-[#1c1c1c] bg-white border rounded-[6px] outline-none transition-colors placeholder:text-[#6e6e6e] focus:border-[#1c1c1c] ${
            error ? "border-[#ff4000]" : "border-[#ecebe8]"
          } ${className}`}
          {...props}
        />
        {error && <p className="text-[12px] text-[#ff4000]">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
