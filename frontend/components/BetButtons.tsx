// Ported from gamblr's MatchButtons: Away/Skip/Home became Skip/Bet.
interface BetButtonsProps {
    onBet: () => void;
    onSkip: () => void;
}

export default function BetButtons({ onBet, onSkip }: BetButtonsProps) {
    return (
        <div className="flex items-center justify-center gap-8">
            <button
                onClick={onSkip}
                className="w-16 h-16 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center border-2 border-gray-300 dark:border-gray-600 hover:border-gray-500"
                aria-label="Skip this bet"
            >
                <svg
                    className="w-8 h-8 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                >
                    <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                    />
                </svg>
            </button>

            <button
                onClick={onBet}
                className="w-16 h-16 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center border-2 border-gray-300 dark:border-gray-600 hover:border-green-500 dark:hover:border-green-500"
                aria-label="Bet on this"
            >
                <span className="text-green-500 font-semibold text-lg">Bet</span>
            </button>
        </div>
    );
}
