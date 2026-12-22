// A labelled range input whose two ends are named.
export default function Slider({ id, label, from, to, onInput, defaultValue }) {
  return (
    <div className="slider">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min="0"
        max="100"
        defaultValue={defaultValue}
        onInput={(e) => onInput(Number(e.target.value) / 100)}
      />
      <span className="ends" aria-hidden="true">
        <span>{from}</span>
        <span>{to}</span>
      </span>
    </div>
  );
}
