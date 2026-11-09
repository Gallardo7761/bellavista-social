import "./FilterBar.css";

export default function FilterBar({ options, value, onChange, label }) {
  return (
    <div className="filters" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button key={key} className="filter" aria-pressed={value === key} onClick={() => onChange(key)}>
          <span className="txt">{text}</span>
        </button>
      ))}
    </div>
  );
}
