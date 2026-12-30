"use client";

export function SelectAllOrders({ formId }: { formId: string }) {
  return (
    <input
      type="checkbox"
      aria-label="Select all orders on this page"
      className="admin-checkbox"
      onChange={(event) => {
        const checked = event.currentTarget.checked;
        document
          .querySelectorAll<HTMLInputElement>(`input[name="ids"][form="${formId}"]`)
          .forEach((box) => {
            box.checked = checked;
          });
      }}
    />
  );
}
