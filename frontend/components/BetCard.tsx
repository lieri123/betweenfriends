"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import type { Bet } from "@/lib/types/bet";
import { formatAmericanOdds } from "@/lib/odds";

// Ported from gamblr's MatchCard. There, right/left meant home/away. A bet
// here can have any number of options, so right = "I want in", left = skip,
// and you pick the option in BetModal.
interface BetCardProps {
    bet: Bet;
    onSwipeRight: () => void;
    onSwipeLeft: () => void;
}

export default function BetCard({ bet, onSwipeRight, onSwipeLeft }: BetCardProps) {
    const x = useMotionValue(0);
    const opacity = useTransform(x, [-150, 0, 150], [0, 1, 0]);
    const rotate = useTransform(x, [-150, 150], [-18, 18]);

    const handleDragEnd = () => {
        const offset = x.get();

        if (offset > 50) {
            onSwipeRight();
        } else if (offset < -50) {
            onSwipeLeft();
        }

        animate(x, 0, { type: "spring", stiffness: 300, damping: 30 });
    };

    return (
        <motion.div
            className="card-container hover:cursor-grab active:cursor-grabbing"
            style={{ x, opacity, rotate }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
        >
            <div className="card-swipe">
                <div className="card-content">
                    <p className="card-meta">
                        from @{bet.creator.username}
                        {bet.closesAt &&
                            ` · closes ${new Date(bet.closesAt).toLocaleString()}`}
                    </p>
                    <h2 className="card-title">{bet.title}</h2>
                    {bet.description && (
                        <p className="card-description">{bet.description}</p>
                    )}
                    <div className="option-list">
                        {bet.options.map((option) => (
                            <div key={option.id} className="team-row">
                                <span className="team-name">{option.label}</span>
                                <span className="team-odd">
                                    {formatAmericanOdds(option.americanOdds)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
