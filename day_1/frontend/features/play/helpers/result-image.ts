import { RESULT_IMAGE } from "../constant";
import type { ResultCard } from "../types";

const MARGIN = 72;
const BARS_HEIGHT = 220;
const MAX_BAR_WIDTH = 160;
const CONTENT_WIDTH = RESULT_IMAGE.width - MARGIN * 2;

function cutToWidth(context: CanvasRenderingContext2D, text: string) {
  if (context.measureText(text).width <= CONTENT_WIDTH) return text;

  const letters = Array.from(text);
  while (
    letters.length > 0 &&
    context.measureText(`${letters.join("").trimEnd()}…`).width > CONTENT_WIDTH
  ) {
    letters.pop();
  }
  return `${letters.join("").trimEnd()}…`;
}

function toTwoLines(context: CanvasRenderingContext2D, text: string) {
  const words = text.trim().split(/\s+/);
  let first = words.shift() ?? "";

  while (
    words.length > 0 &&
    context.measureText(`${first} ${words[0]}`).width <= CONTENT_WIDTH
  ) {
    first = `${first} ${words.shift()}`;
  }
  return [first, words.join(" ")]
    .filter(Boolean)
    .map((line) => cutToWidth(context, line));
}

function drawBars(
  context: CanvasRenderingContext2D,
  bars: ResultCard["bars"],
  colors: { bar: string; highlight: string },
) {
  if (bars.length === 0) return;

  const gap = bars.length > 20 ? 6 : 12;
  const width = Math.min(
    MAX_BAR_WIDTH,
    (CONTENT_WIDTH - gap * (bars.length - 1)) / bars.length,
  );
  const highest = Math.max(1, ...bars.map(({ score }) => score));

  bars.forEach(({ score, isHighlighted }, index) => {
    const height = Math.max(12, (score / highest) * BARS_HEIGHT);
    const radius = Math.min(8, width / 2);
    context.fillStyle = isHighlighted ? colors.highlight : colors.bar;
    context.beginPath();
    context.roundRect(
      MARGIN + index * (width + gap),
      RESULT_IMAGE.height - height,
      width,
      height,
      [radius, radius, 0, 0],
    );
    context.fill();
  });
}

export async function drawResultImage(
  canvas: HTMLCanvasElement,
  card: ResultCard,
) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't create the image.");

  const theme = getComputedStyle(document.documentElement);
  const color = (name: string) => theme.getPropertyValue(`--color-${name}`);
  const family = getComputedStyle(document.body).fontFamily;
  const font = (size: number, weight = 600) => `${weight} ${size}px ${family}`;
  await Promise.all([
    document.fonts.load(font(40)),
    document.fonts.load(font(40, 400)),
  ]);

  canvas.width = RESULT_IMAGE.width;
  canvas.height = RESULT_IMAGE.height;
  context.fillStyle = color("brand-900");
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.textBaseline = "alphabetic";

  context.fillStyle = color("ink-0");
  context.font = font(44);
  toTwoLines(context, card.quizTitle).forEach((line, index) => {
    context.fillText(line, MARGIN, 112 + index * 54);
  });

  let size = 150;
  context.font = font(size);
  while (size > 60 && context.measureText(card.headline).width > CONTENT_WIDTH) {
    size -= 6;
    context.font = font(size);
  }
  context.fillStyle = color("brand-200");
  context.fillText(card.headline, MARGIN - size * 0.04, 326);

  context.fillStyle = color("ink-0");
  context.font = font(40, 400);
  context.fillText(cutToWidth(context, card.detail), MARGIN, 394);

  drawBars(context, card.bars, {
    bar: color("brand-700"),
    highlight: color("brand-300"),
  });
}

export function toImageFile(canvas: HTMLCanvasElement) {
  return new Promise<File>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(
          new File([blob], RESULT_IMAGE.fileName, { type: "image/png" }),
        );
      } else {
        reject(new Error("This browser can't create the image."));
      }
    }, "image/png");
  });
}

export function copyImage(file: File) {
  return navigator.clipboard.write([new ClipboardItem({ [file.type]: file })]);
}
