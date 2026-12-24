"use client";

import { useThumbnails } from "../../hooks/use-thumbnails";

type ThumbnailPickerProps<T extends string> = {
  label: string;
  value: T | null;
  options: { id: T; name: string; model: string | null }[];
  color: string;
  columns: 4 | 5;
  tall?: boolean;
  onChange: (value: T) => void;
};

export function ThumbnailPicker<T extends string>({
  label,
  value,
  options,
  color,
  columns,
  tall = false,
  onChange,
}: ThumbnailPickerProps<T>) {
  const models = options.flatMap((option) => option.model ?? []);
  const images = useThumbnails(models, color);

  return (
    <fieldset role="radiogroup" className="min-w-0">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div
        className={`grid gap-1.5 ${columns === 5 ? "grid-cols-5" : "grid-cols-4"}`}
      >
        {options.map((option) => {
          const image = option.model ? images[option.model] : undefined;
          return (
            <label
              key={option.id}
              className="flex cursor-pointer flex-col items-center rounded-lg border border-transparent pt-1 pb-1.5 transition-colors hover:bg-ink-100 has-checked:border-brand-600 has-checked:bg-brand-50 has-focus-visible:ring-2 has-focus-visible:ring-ring"
            >
              <input
                type="radio"
                name={label}
                className="sr-only"
                checked={option.id === value}
                onChange={() => onChange(option.id)}
              />
              <span className={`grid place-items-center ${tall ? "h-16" : "h-13"}`}>
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image}
                    alt=""
                    className={tall ? "size-16" : "size-13"}
                  />
                ) : (
                  <span
                    className={
                      option.model
                        ? "size-8 rounded-full bg-ink-100"
                        : "h-px w-6 -rotate-45 bg-ink-400"
                    }
                  />
                )}
              </span>
              <span className="text-xs">{option.name}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
