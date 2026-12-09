import type { AwardItem } from "@/lib/awards";

export function AwardResult({ award }: { award: AwardItem }) {
  return (
    <span className="award-result">
      <small>Competition result</small>
      <strong>{award.place}</strong>
      <span>{award.label}</span>
    </span>
  );
}
