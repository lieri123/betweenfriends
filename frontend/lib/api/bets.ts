import { apiFetch } from "@/lib/api/client";
import type { Bet } from "@/lib/types/bet";

export interface PlaceWagerResult {
    success: boolean;
    error?: string;
}

/** Bets your friends sent you that are still open. Replaces gamblr's getBets(). */
export async function getInvitedBets(): Promise<Bet[]> {
    return apiFetch<Bet[]>("/api/bets/invited?status=OPEN");
}

/**
 * Replaces gamblr's placeBet(). The backend must re-check everything (bet is
 * open, you were invited, stake limits, one wager per bet), since anyone can
 * call this endpoint directly.
 */
export async function placeWager(
    betId: number,
    optionId: number,
    stake: number
): Promise<PlaceWagerResult> {
    try {
        await apiFetch(`/api/bets/${betId}/wagers`, {
            method: "POST",
            body: JSON.stringify({ optionId, stake }),
        });
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : "Couldn't place that bet.",
        };
    }
}
