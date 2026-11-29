"use client";

import BetFeed from "@/components/BetFeed";
import { getInvitedBets } from "@/lib/api/bets";

export default function BetsPage() {
    return <BetFeed title="Bets From Friends" loadBets={getInvitedBets} />;
}
