import Link from "next/link";
import ItemRow, { type Row } from "./ItemRow";

export type Day = { id: string; label: string; href: string; rows: Row[] };

/** 날짜별로 묶은 소식 목록 */
export default function DayList({ days, hideCategory }: { days: Day[]; hideCategory?: boolean }) {
  return (
    <ol className="days">
      {days.map((d) => (
        <li key={d.id}>
          <Link href={d.href} className="days-date">
            {d.label}
          </Link>
          <ul>
            {d.rows.map((r) => (
              <li key={r.href}>
                <ItemRow r={r} hideCategory={hideCategory} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
