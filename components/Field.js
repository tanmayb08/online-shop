// A labelled input with an optional error message. Ids are used by the Selenium tests.
export default function Field({ id, label, type = "text", value, onChange, error, placeholder }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        placeholder={placeholder}
        className={error ? "invalid" : ""}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <div className="error" id={`err-${id}`}>{error}</div>}
    </div>
  );
}
