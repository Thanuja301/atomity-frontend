import { useMemo } from "react";

// Each time period applies a different deterministic scale to the metrics
// so bars visibly re-animate when you switch periods.
const MULTIPLIERS: Record<string, number[]> = {
  "Last 7 Days":  [0.22, 0.18, 0.25, 0.20],
  "Last 30 Days": [1.00, 1.00, 1.00, 1.00],
  "Last 90 Days": [2.85, 3.10, 2.60, 2.90],
  "YTD":          [4.20, 3.80, 4.60, 4.10],
};

export function useTimePeriodMultipliers(period: string): number[] {
  return useMemo(
    () => MULTIPLIERS[period] ?? [1, 1, 1, 1],
    [period]
  );
}
