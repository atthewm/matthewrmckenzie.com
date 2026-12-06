import type { WhoopSleepScore } from "./client";
import { localDay } from "./public";

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** Format the workout's local calendar day, even if the viewer has since traveled. */
export function workoutDateLabel(workout: { start?: string; timezone_offset?: string; day?: string }): string {
  const day = workout.start ? localDay(workout.start, workout.timezone_offset) : workout.day;
  if (!day) return "--";
  const date = new Date(`${day}T00:00:00Z`);
  return Number.isFinite(date.getTime()) ? dayFormat.format(date) : "--";
}

/** Sum only the stages WHOOP measured as sleep. A gap has no known sleep state. */
export function measuredSleepMs(stages?: Partial<WhoopSleepScore["stage_summary"]>): number | null {
  if (!stages) return null;
  const durations = [
    stages.total_light_sleep_time_milli,
    stages.total_slow_wave_sleep_time_milli,
    stages.total_rem_sleep_time_milli,
  ];
  let asleep = 0;
  for (const duration of durations) {
    if (typeof duration !== "number" || !Number.isFinite(duration) || duration < 0) return null;
    asleep += duration;
  }
  if (asleep === 0 && !stages.total_awake_time_milli && (stages.total_no_data_time_milli ?? 0) > 0) return null;
  return asleep;
}
