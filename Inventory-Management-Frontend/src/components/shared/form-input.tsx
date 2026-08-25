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
      <label htmlFor={id} className="block text-sm text-gray-700 mb-1">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border rounded px-3 py-2 text-gray-600"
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
