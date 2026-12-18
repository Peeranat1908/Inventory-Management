type FormActionsProps = Readonly<{
  onCancel: () => void;
  onSubmit?: () => void;
  saving?: boolean;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
}>;

export default function FormActions({
  onCancel,
  saving = false,
  disabled = false,
  submitLabel = "Save",
  cancelLabel = "Cancel",
}: FormActionsProps) {
  return (
    <div className="flex items-center justify-end gap-2 pt-4 mt-2 border-t border-zinc-200">
      <button
        type="button"
        onClick={onCancel}
        className="px-3.5 py-1.5 text-xs font-medium border border-zinc-200 rounded-md text-zinc-700 bg-white hover:bg-zinc-50 transition cursor-pointer"
      >
        {cancelLabel}
      </button>
      <button
        type="submit"
        disabled={saving || disabled}
        className="px-3.5 py-1.5 text-xs font-medium bg-[#337bb3] hover:bg-[#296594] text-white rounded-md disabled:opacity-50 transition cursor-pointer"
      >
        {saving ? "Saving..." : submitLabel}
      </button>
    </div>
  );
}
