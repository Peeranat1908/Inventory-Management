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
    <div className="flex items-center justify-end gap-2 pt-2">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 border rounded text-black"
      >
        {cancelLabel}
      </button>
      <button
        type="submit"
        disabled={saving}
        className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
      >
        {saving ? "Saving..." : submitLabel}
      </button>
    </div>
  );
}
