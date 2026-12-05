export function QueryNote({
  saved,
  error,
  savedText,
  errors,
}: {
  saved?: string;
  error?: string;
  savedText?: string;
  errors?: Record<string, string>;
}) {
  if (saved) {
    return (
      <p className="notice" role="status">
        {savedText || "Saved."}
      </p>
    );
  }
  if (error) {
    return (
      <p className="alert" role="alert">
        {errors?.[error] || "That request could not be completed."}
      </p>
    );
  }
  return null;
}
