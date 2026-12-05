export function RuledSlip({
  spelling,
  caption,
  filing,
}: {
  spelling: string;
  caption?: string;
  filing?: string;
}) {
  return (
    <figure className="slip">
      <div className="rule" />
      <p className="slip-word">{spelling}</p>
      <div className="rule" />
      {caption ? <figcaption className="slip-caption">{caption}</figcaption> : null}
      {filing ? <p className="slip-filing">{filing}</p> : null}
    </figure>
  );
}
