import "./Toggle.css";

// An on/off switch with a label and optional description underneath.
// It's a real checkbox underneath, so it works with the keyboard and screen readers.
export function Toggle({
  id,
  label,
  description,
  isOn,
  isDisabled = false,
  onChange,
}) {
  function handleChange(event) {
    onChange(event.target.checked);
  }

  return (
    <label
      className={`toggle ${isDisabled ? "toggle--disabled" : ""}`}
      htmlFor={id}
    >
      <span className="toggle__text">
        <span className="toggle__label">{label}</span>
        {description && <span className="muted">{description}</span>}
      </span>
      <input
        type="checkbox"
        id={id}
        className="toggle__input"
        checked={isOn}
        disabled={isDisabled}
        onChange={handleChange}
      />
      <span className="toggle__switch" aria-hidden="true"></span>
    </label>
  );
}
