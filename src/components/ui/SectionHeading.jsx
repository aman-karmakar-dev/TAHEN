export default function SectionHeading({ eyebrow, title, lede }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="mt-3 font-display text-3xl leading-tight tracking-display sm:text-4xl">
        {title}
      </h2>
      {lede && <p className="lede">{lede}</p>}
    </div>
  )
}
