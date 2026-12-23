import type { Metadata } from "next";
import { LeaderboardTable } from "@/features/console/components/leaderboard-table";

export const metadata: Metadata = { title: "Leaderboard" };

export default function LeaderboardPage() {
  return <LeaderboardTable />;
}
