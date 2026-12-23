import { formatNumber } from "@/features/console/helpers/format";
import { RESULT_IMAGE } from "../constant";
import type { LiveGame, ResultCard, Score } from "../types";
import { formatPlace } from "./format";

const POST_TITLE_LENGTH = 100;

function count(value: number, noun: string) {
  return `${formatNumber(value)} ${noun}${value === 1 ? "" : "s"}`;
}

function shortTitle(title: string) {
  return title.length > POST_TITLE_LENGTH
    ? `${title.slice(0, POST_TITLE_LENGTH - 1).trimEnd()}…`
    : title;
}

function toBars(scores: Score[], highlighted: Score | undefined) {
  const shown = scores.slice(0, RESULT_IMAGE.maxBars);
  if (highlighted && !shown.includes(highlighted)) {
    shown[shown.length - 1] = highlighted;
  }
  return shown.map((score) => ({
    score: score.total_score,
    isHighlighted: score === highlighted,
  }));
}

function withSiteLink(text: string) {
  const { hostname, origin } = window.location;
  const isPrivate = !hostname.includes(".") || /^[\d.]+$/.test(hostname);
  return isPrivate ? text : `${text}\n\n${origin}`;
}

export function playerResult(
  game: LiveGame,
  mine: Score,
  scores: Score[],
): ResultCard {
  const headline = `${formatPlace(mine.rank)} of ${formatNumber(scores.length)}`;
  const points = count(mine.total_score, "point");

  return {
    quizTitle: game.quiz_title,
    headline,
    detail: points,
    post: withSiteLink(
      `I finished ${headline} in the “${shortTitle(game.quiz_title)}” live quiz with ${points}.`,
    ),
    bars: toBars(scores, mine),
  };
}

export function hostResult(game: LiveGame, scores: Score[]): ResultCard {
  const players = count(scores.length, "player");
  const questions = count(game.question_count, "question");

  return {
    quizTitle: game.quiz_title,
    headline: players,
    detail: `${questions}, played live`,
    post: withSiteLink(
      `I just hosted the “${shortTitle(game.quiz_title)}” live quiz for ${players}. Thanks for playing!`,
    ),
    bars: toBars(scores, scores[0]),
  };
}

export function xPostUrl(text: string) {
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
}

export function linkedInPostUrl(text: string) {
  return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
}
