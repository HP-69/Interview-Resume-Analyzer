const LEVELS = [
    { min: 80, className: "score--high", label: "Strong match for this role" },
    { min: 60, className: "score--mid", label: "Good match with some gaps" },
    { min: 0, className: "score--low", label: "Needs focused preparation" }
]

export const getScoreLevel = (score) => LEVELS.find(({ min }) => score >= min) ?? LEVELS.at(-1)
