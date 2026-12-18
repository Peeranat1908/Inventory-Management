import { useId } from "react";

type FormSelectProps = Readonly<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ id: string; name: string }>;
  placeholder?: string;
}>;

export default function FormSelect({
  label,
  value,
  onChange,
  options,
  placeholder = "Select option",
}: FormSelectProps) {
  const id = useId();

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-zinc-700 mb-1.5"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
          </option>
        ))}
      </select>
    </div>
  );
}
