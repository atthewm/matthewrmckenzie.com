import { expect, test } from "vitest";
import { measuredSleepMs, workoutDateLabel } from "./display";

test("uses the workout's recorded date for both the owner and the public view", () => {
  const start = "2026-12-05T01:30:00.000Z";
  expect(workoutDateLabel({ start, timezone_offset: "-06:00" })).toBe("Dec 4");
  expect(workoutDateLabel({ start, timezone_offset: "+11:00" })).toBe("Dec 5");
  expect(workoutDateLabel({ start, timezone_offset: "Z" })).toBe("Dec 5");
  expect(workoutDateLabel({ day: "2026-12-04" })).toBe("Dec 4");
  expect(workoutDateLabel({ start: "invalid" })).toBe("--");
});

test("counts measured sleep and excludes awake or unrecorded time", () => {
  const hour = 3_600_000;
  const stages = {
    total_in_bed_time_milli: 8 * hour, total_awake_time_milli: hour, total_no_data_time_milli: hour,
    total_light_sleep_time_milli: 3 * hour, total_slow_wave_sleep_time_milli: hour, total_rem_sleep_time_milli: 2 * hour,
  };
  expect(measuredSleepMs(stages)).toBe(6 * hour);
  expect(measuredSleepMs({ ...stages, total_light_sleep_time_milli: undefined })).toBeNull();
  expect(measuredSleepMs({ ...stages, total_light_sleep_time_milli: -1 })).toBeNull();
});

test("distinguishes a measured zero from missing stages or a completely unrecorded night", () => {
  const zero = { total_light_sleep_time_milli: 0, total_slow_wave_sleep_time_milli: 0, total_rem_sleep_time_milli: 0 };
  expect(measuredSleepMs({ ...zero, total_awake_time_milli: 60_000 })).toBe(0);
  expect(measuredSleepMs({ ...zero, total_no_data_time_milli: 60_000 })).toBeNull();
  expect(measuredSleepMs()).toBeNull();
});
