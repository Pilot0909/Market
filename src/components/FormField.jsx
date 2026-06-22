export default function FormField({
  label,
  id,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  autoComplete,
  hint,
}) {
  const hasError = Boolean(error);

  return (
    <label className={`field ${hasError ? 'field--error' : ''}`} htmlFor={id}>
      <span>{label}</span>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${id}-error` : undefined}
      />
      {hint && !hasError && <small className="field__hint">{hint}</small>}
      {hasError && (
        <span id={`${id}-error`} className="field__error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
