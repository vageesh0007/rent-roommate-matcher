
type MatchProfile = {
  budgetMin: number;
  budgetMax: number;
  area: string;
  sleepType: string;
  cleanliness: number;
  food: string;
  smoking: boolean;
  drinking: boolean;
  guestPolicy: string;
};

// 1. Check whether budgets overlap
export function hasBudgetOverlap(
  me: MatchProfile,
  other: MatchProfile
): boolean {
  return (
    me.budgetMin <= other.budgetMax &&
    other.budgetMin <= me.budgetMax
  );
}

// 2. Calculate compatibility score
export function computeScore(
  me: MatchProfile,
  other: MatchProfile
): number {

  if (!hasBudgetOverlap(me, other)) {
    return 0;
  }

  let score = 0;

  // A. Budget overlap (25 points)
  const overlap = Math.max(
    0,
    Math.min(me.budgetMax, other.budgetMax) -
    Math.max(me.budgetMin, other.budgetMin)
  );

  const smallerRange = Math.min(
    me.budgetMax - me.budgetMin,
    other.budgetMax - other.budgetMin
  );

  const budgetScore =
    smallerRange === 0
      ? 25
      : (overlap / smallerRange) * 25;

  score += budgetScore;

  // B. Sleep schedule (20 points)
  if (me.sleepType === other.sleepType) {
    score += 20;
  }

  // C. Cleanliness (20 points)
  const difference = Math.abs(
    me.cleanliness - other.cleanliness
  );

  score += 20 * (1 - difference / 4);

  // D. Lifestyle preferences (15 points)
  if (me.food === other.food) {
    score += 5;
  }

  if (me.smoking === other.smoking) {
    score += 5;
  }

  if (me.drinking === other.drinking) {
    score += 5;
  }

  // E. Area (10 points)
  if (
    me.area.toLowerCase() ===
    other.area.toLowerCase()
  ) {
    score += 10;
  }

  // F. Guest policy (10 points)
  const guestOrder = ["rare", "sometimes", "often"];

  const myGuest = guestOrder.indexOf(me.guestPolicy);
  const otherGuest = guestOrder.indexOf(other.guestPolicy);

  if (myGuest !== -1 && otherGuest !== -1) {
    if (myGuest === otherGuest) {
      score += 10;
    } else if (Math.abs(myGuest - otherGuest) === 1) {
      score += 5;
    }
  }

  // Return an integer between 0 and 100
  return Math.max(0, Math.min(100, Math.round(score)));
}
