const DIVISIONS: ReadonlyArray<{ amount: number; unit: string }> = [
	{ amount: 60, unit: "sec" },
	{ amount: 60, unit: "m" },
	{ amount: 24, unit: "h" },
	{ amount: 30, unit: "d" },
	{ amount: 12, unit: "mo" },
	{ amount: Number.POSITIVE_INFINITY, unit: "y" }
];

export function fromNowAbbreviated(date: Date | string | number): string {
	const targetMs = new Date(date).getTime();
	const nowMs = new Date(Date.now()).getTime();

	if (Number.isNaN(targetMs) || Number.isNaN(nowMs)) {
		return "";
	}

	const diffSeconds = (targetMs - nowMs) / 1000;
	const isFuture = diffSeconds > 0;
	let duration = Math.abs(diffSeconds);

	if (duration < 1) {
		return "now";
	}

	for (const { amount, unit } of DIVISIONS) {
		if (duration < amount) {
			const value = Math.round(duration);
			const formatted = `${value}${unit}`;

			return isFuture ? `in ${formatted}` : `${formatted} ago`;
		}
		duration /= amount;
	}

	return "";
}
