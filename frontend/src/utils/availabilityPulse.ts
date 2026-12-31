export interface AvailabilityStatus {
  quarterLabel: string;
  badgeText: string;
  slotsOpen: number;
}

/**
 * Computes the active booking quarter label (e.g. "Q1 2027") from a date.
 * In December of a year, rolls forward to Q1 of the upcoming year.
 */
export function getBookingQuarterLabel(date: Date = new Date()): string {
  const month = date.getMonth(); // 0-indexed (11 = December)
  const year = date.getFullYear();

  if (month === 11) {
    return `Q1 ${year + 1}`;
  }

  const quarter = Math.floor(month / 3) + 1;
  return `Q${quarter} ${year}`;
}

export function getAvailabilityStatus(
  date: Date = new Date(),
  slotsOpen = 2
): AvailabilityStatus {
  const quarterLabel = getBookingQuarterLabel(date);
  return {
    quarterLabel,
    slotsOpen,
    badgeText: `Accepting ${quarterLabel} Projects • ${slotsOpen} Studio Slots Open`,
  };
}
