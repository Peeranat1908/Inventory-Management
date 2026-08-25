// Utility to prevent non-numeric input in number fields
export const preventNonNumericKeys = (
  e: React.KeyboardEvent<HTMLInputElement>
) => {
  if (["e", "E", "+", "-", ".", ","].includes(e.key)) e.preventDefault();
};

// Utility to handle paste events for number fields
export const handlePasteDigitsOnly = (
  e: React.ClipboardEvent<HTMLInputElement>
) => {
  const text = e.clipboardData.getData("text");
  if (!/^\d+$/.test(text)) e.preventDefault();
};
