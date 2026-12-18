type FormActionsProps = Readonly<{
  onCancel: () => void;
  onSubmit?: () => void;
  saving?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
}>;

export default function FormActions({
  onCancel,
  saving = false,
  submitLabel = "Save",
  cancelLabel = "Cancel",
}: FormActionsProps) {
  return (
    <div className="flex items-center justify-end gap-2.5 pt-4 mt-2 border-t border-slate-100">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 text-sm font-medium border border-slate-200 rounded-xl text-slate-700 bg-white hover:bg-slate-50 transition cursor-pointer"
      >
        {cancelLabel}
      </button>
      <button
        type="submit"
        disabled={saving}
        className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs shadow-indigo-600/20 disabled:opacity-50 transition cursor-pointer"
      >
        {saving ? "Saving..." : submitLabel}
      </button>
    </div>
  );
}
