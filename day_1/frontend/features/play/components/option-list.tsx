import { Check, X } from "lucide-react";
import type { LiveOption } from "../types";

type OptionListProps = {
  options: LiveOption[];
  chosenId?: number | null;
  isRevealed?: boolean;
  isLocked?: boolean;
  onChoose?: (optionId: number) => void;
};

function optionStyle(
  { is_correct }: LiveOption,
  isChosen: boolean,
  isRevealed: boolean,
) {
  if (isRevealed && is_correct) {
    return "border-primary bg-primary text-primary-foreground";
  }
  if (isRevealed && isChosen) {
    return "border-danger bg-danger-muted text-danger";
  }
  if (isRevealed) return "border-border text-muted-foreground";
  if (isChosen) return "border-primary bg-accent text-accent-foreground";
  return "border-input";
}

function resultLabel({ is_correct }: LiveOption, isChosen: boolean) {
  if (is_correct) return isChosen ? "Your answer, correct" : "Correct answer";
  return isChosen ? "Your answer" : null;
}

export function OptionList({
  options,
  chosenId = null,
  isRevealed = false,
  isLocked = false,
  onChoose,
}: OptionListProps) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {options.map((option, index) => {
        const isChosen = option.id === chosenId;
        const result = isRevealed ? resultLabel(option, isChosen) : null;
        const className = `flex min-h-16 w-full items-center gap-4 rounded-lg border px-4 py-3 text-left ${optionStyle(option, isChosen, isRevealed)}`;
        const content = (
          <>
            <span aria-hidden className="text-lg font-semibold">
              {String.fromCharCode(65 + index)}
            </span>
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="font-medium break-words">
                {option.option_text}
              </span>
              {result ? <span className="text-sm">{result}</span> : null}
            </span>
            {isRevealed && option.is_correct ? (
              <Check aria-hidden className="size-5 shrink-0" />
            ) : null}
            {isRevealed && isChosen && !option.is_correct ? (
              <X aria-hidden className="size-5 shrink-0" />
            ) : null}
          </>
        );

        return (
          <li key={option.id} className="grid">
            {onChoose && !isRevealed ? (
              <button
                type="button"
                aria-pressed={isChosen}
                aria-disabled={isLocked || undefined}
                onClick={() => {
                  if (!isLocked) onChoose(option.id);
                }}
                className={`${className} outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${isLocked ? "cursor-default" : "hover:border-primary"} ${isLocked && !isChosen ? "opacity-60" : ""}`}
              >
                {content}
              </button>
            ) : (
              <div className={className}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
