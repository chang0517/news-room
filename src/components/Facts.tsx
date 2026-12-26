/** "약 1,600대 (보도)" → 큰 글씨 "약 1,600대" + 작은 글씨 "보도" */
export function splitValue(v: string) {
  const m = v.match(/^(.+?) \((.+)\)$/);
  return m && !m[1].includes("(") ? { main: m[1], note: m[2] } : { main: v, note: "" };
}

export default function Facts({ numbers, wide }: { numbers: { label: string; value: string }[]; wide?: boolean }) {
  return (
    <dl className={wide ? "facts facts-wide" : "facts"}>
      {numbers.map((n) => {
        const { main, note } = splitValue(n.value);
        return (
          <div key={n.label}>
            <dt>{n.label}</dt>
            <dd data-long={main.length > 14 ? "" : undefined}>
              {main}
              {note ? <small>{note}</small> : null}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
