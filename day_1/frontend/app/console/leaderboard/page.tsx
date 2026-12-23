import type { Metadata } from "next";
import { SignedInOnly } from "@/features/console/components/signed-in-only";
import { LeaderboardTable } from "@/features/console/components/leaderboard-table";

export const metadata: Metadata = { title: "Leaderboard" };

export default function LeaderboardPage() {
  return (
    <SignedInOnly>
      <LeaderboardTable />
    </SignedInOnly>
  );
}
