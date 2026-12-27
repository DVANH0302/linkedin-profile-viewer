// "Jan 2022" and "Present" -> "Jan 2022 – Present". Leaves out a missing date.
export function formatDates(start: string | null, end: string | null) {
  return [start, end].filter(Boolean).join(" – ");
}
