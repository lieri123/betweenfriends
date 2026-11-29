// Gamblr's BetProfile had fixed home_team/away_team columns. Here a bet is
// whatever the creator writes, with as many priced options as they want.

export type BetStatus = "OPEN" | "LOCKED" | "SETTLED" | "CANCELLED";

export interface BetUser {
    id: number;
    username: string;
    fullName: string;
}

export interface BetOption {
    id: number;
    label: string;
    /** American odds set by the creator, e.g. +150 or -200. */
    americanOdds: number;
}

export interface Wager {
    id: number;
    optionId: number;
    stake: number;
    /** The odds when the wager was placed, so later odds changes don't affect it. */
    americanOdds: number;
}

export interface Bet {
    id: number;
    title: string;
    description: string | null;
    creator: BetUser;
    status: BetStatus;
    /** ISO timestamp after which no new wagers are accepted, or null. */
    closesAt: string | null;
    options: BetOption[];
    /** The current user's wager on this bet, if they've placed one. */
    myWager: Wager | null;
}
