import React, { useId } from "react";

type FormInputProps = Readonly<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "number";
  placeholder?: string;
  required?: boolean;
  min?: number;
  step?: number;
  inputMode?: "text" | "numeric";
  pattern?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onPaste?: (e: React.ClipboardEvent<HTMLInputElement>) => void;
}>;

export default function FormInput({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
  min,
  step,
  inputMode,
  pattern,
  onKeyDown,
  onPaste,
}: FormInputProps) {
  const id = useId();

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-zinc-700 mb-1.5"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
        placeholder={placeholder}
        required={required}
        min={min}
        step={step}
        inputMode={inputMode}
        pattern={pattern}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
      />
    </div>
  );
}
