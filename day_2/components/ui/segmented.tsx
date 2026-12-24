type SegmentedProps<T extends string> = {
  label: string;
  value: T;
  options: { id: T; name: string }[];
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedProps<T>) {
  return (
    <fieldset role="radiogroup" className="min-w-0">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex rounded-lg bg-ink-100 p-0.5">
        {options.map((option) => (
          <label
            key={option.id}
            className="flex-1 cursor-pointer rounded-md px-1.5 py-1.5 text-center text-[13px] whitespace-nowrap text-muted-foreground transition-colors has-checked:bg-ink-0 has-checked:font-medium has-checked:text-foreground has-checked:shadow-sm has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name={label}
              className="sr-only"
              checked={option.id === value}
              onChange={() => onChange(option.id)}
            />
            {option.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
