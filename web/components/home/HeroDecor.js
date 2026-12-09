import { Atom, BookOpen, GraduationCap, Globe, Library, Microscope, Pencil, Send, Sparkle} from "lucide-react";

// Phone-only hero decoration (below 520px), drawn in code so it fits any width.
// Two dashed trails, one above the title and one below the link, with an icon
// on each crossing and a small star on each peak. Everything in a trail lives in
// one SVG, so the path, the icons and the gaps cut into the path scale together.
// From 520px up the wide illustration is used instead.
const TINT = "text-accent/60 dark:text-[color-mix(in_srgb,var(--color-accent)_55%,white)]";

const VIEW_W = 390;
const VIEW_H = 52;

// Waves cross y=26 at x=97, 195 and 292. Icons sit on the crossings, stars on
// the peaks and troughs. The bottom trail is the same wave in the other phase.
const TOP = {
  id: "hero-trail-top",
  path: "M0 26 Q 49 2 97 26 T 195 26 T 292 26 T 390 26",
  icons: [
    { Icon: Pencil, x: 97, rot: 20 },
    { Icon: Send, x: 195, rot: -8 },
    { Icon: Library, x: 292, rot: 0 },
  ],
  stars: [
    { x: 48, y: 14 },
    { x: 146, y: 38 },
    { x: 244, y: 14 },
    { x: 341, y: 38 },
  ],
};

const BOTTOM = {
  id: "hero-trail-bottom",
  path: "M0 26 Q 49 50 97 26 T 195 26 T 292 26 T 390 26",
  icons: [
    { Icon: Microscope, x: 97, rot: -6 },
    { Icon: Globe, x: 195, rot: 12 },
    { Icon: BookOpen, x: 292, rot: -10 },
  ],
  stars: [
    { x: 48, y: 38 },
    { x: 146, y: 14 },
    { x: 244, y: 38 },
    { x: 341, y: 14 },
  ],
};

const ICON_SIZE = 24;
const STAR_SIZE = 11;

function Trail({ id, path, icons, stars }) {
  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className={`block w-full h-auto ${TINT}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        {/* Cuts a clear circle around every icon so the dashes do not run through it */}
        <mask id={id}>
          <rect width={VIEW_W} height={VIEW_H} fill="white" stroke="none" />
          {icons.map((icon) => (
            <circle key={icon.x} cx={icon.x} cy="26" r="17" fill="black" stroke="none" />
          ))}
          {stars.map((star) => (
            <circle key={star.x} cx={star.x} cy={star.y} r="9" fill="black" stroke="none" />
          ))}
        </mask>
      </defs>

      <path d={path} strokeWidth="1.5" strokeDasharray="2 6" opacity="0.7" mask={`url(#${id})`} />

      {icons.map(({ Icon, x, rot }) => (
        <g key={x} transform={`rotate(${rot} ${x} 26)`}>
          <Icon x={x - ICON_SIZE / 2} y={26 - ICON_SIZE / 2} size={ICON_SIZE} strokeWidth={1.75} />
        </g>
      ))}

      {stars.map(({ x, y }) => (
        <Sparkle key={x} x={x - STAR_SIZE / 2} y={y - STAR_SIZE / 2} size={STAR_SIZE} strokeWidth={1.75} />
      ))}
    </svg>
  );
}

// Background layer. The hero content has 56px of padding top and bottom on
// phones and each trail is at most 56px tall, so they never touch the text.
export default function HeroDecor() {
  return (
    <div aria-hidden="true" className="absolute inset-0 min-[520px]:hidden pointer-events-none">
      {/* Soft glow behind the title */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,color-mix(in_srgb,var(--color-accent)_28%,transparent),transparent_62%)]" />

      <div className="absolute inset-x-0 top-0 mx-auto max-w-[420px]">
        <Trail {...TOP} />
      </div>
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[420px]">
        <Trail {...BOTTOM} />
      </div>
    </div>
  );
}

// The title with a small icon on each side on phones wide enough to fit them.
// The icons belong to the title row, so they stay level with it however the
// text below wraps. From 520px up this renders exactly the plain h1.
export function HeroTitle({ children }) {
  return (
    <div className="relative mb-3">
      <GraduationCap
        aria-hidden="true"
        className={`hidden min-[360px]:block min-[520px]:hidden absolute left-0 top-1/2 -translate-y-1/2 -rotate-12 w-6 h-6 ${TINT}`}
      />
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{children}</h1>
      <Atom
        aria-hidden="true"
        className={`hidden min-[360px]:block min-[520px]:hidden absolute right-0 top-1/2 -translate-y-1/2 rotate-12 w-6 h-6 ${TINT}`}
      />
    </div>
  );
}