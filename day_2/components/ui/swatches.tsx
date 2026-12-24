type SwatchesProps = {
  label: string;
  value: string;
  colors: { value: string; name: string }[];
  onChange: (value: string) => void;
};

export function Swatches({ label, value, colors, onChange }: SwatchesProps) {
  const isCustom = !colors.some((color) => color.value === value);
  const ring =
    "outline-2 outline-offset-2 outline-transparent transition-[outline-color,scale] hover:scale-110 has-checked:outline-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-4";

  return (
    <fieldset role="radiogroup" className="min-w-0">
      <legend className="mb-2.5 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2.5">
        {colors.map((color) => (
          <label
            key={color.value}
            title={color.name}
            className={`size-7 cursor-pointer rounded-full border border-ink-950/15 ${ring}`}
            style={{ backgroundColor: color.value }}
          >
            <input
              type="radio"
              name={label}
              aria-label={color.name}
              className="sr-only"
              checked={color.value === value}
              onChange={() => onChange(color.value)}
            />
          </label>
        ))}
        <label
          title="Pick any colour"
          className={`grid size-7 cursor-pointer place-items-center rounded-full border border-dashed border-ink-500 text-base leading-none text-ink-600 ${ring} ${isCustom ? "outline-foreground!" : ""}`}
          style={isCustom ? { backgroundColor: value } : undefined}
        >
          {isCustom ? null : <span aria-hidden>+</span>}
          <input
            type="color"
            aria-label={`${label}: pick any colour`}
            className="sr-only"
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        </label>
      </div>
    </fieldset>
  );
}
