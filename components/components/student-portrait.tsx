import type { PortraitSpec } from '@/lib/data'

const SKIN = '#F6DCCB'
const LINE = '#3B281E'
const BLUSH = '#EFA9A0'

function HairBack({ spec }: { spec: PortraitSpec }) {
  const c = spec.hair
  switch (spec.hairStyle) {
    case 'long':
      return <path d="M28 58 C26 30 44 22 60 22 C78 22 94 30 92 58 L96 118 L24 118 Z" fill={c} stroke={LINE} strokeWidth="1.6" />
    case 'straight':
      return <path d="M30 56 C28 30 44 22 60 22 C76 22 92 30 90 56 L92 112 L28 112 Z" fill={c} stroke={LINE} strokeWidth="1.6" />
    case 'wavy':
      return <path d="M30 58 C28 32 44 24 60 24 C76 24 92 32 90 58 C96 72 88 82 94 94 L26 94 C32 82 24 72 30 58 Z" fill={c} stroke={LINE} strokeWidth="1.6" />
    case 'bob':
      return <path d="M30 58 C28 32 44 24 60 24 C76 24 92 32 90 58 L92 84 L28 84 Z" fill={c} stroke={LINE} strokeWidth="1.6" />
    default:
      return null
  }
}

function HairFront({ spec }: { spec: PortraitSpec }) {
  const c = spec.hair
  switch (spec.hairStyle) {
    case 'messy':
      return <path d="M32 58 C28 34 42 22 60 22 C80 22 94 34 88 58 C84 48 80 46 76 50 C74 42 66 42 64 48 C60 40 50 42 50 50 C44 44 36 48 32 58 Z" fill={c} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
    case 'short':
      return <path d="M32 58 C30 32 46 24 60 24 C76 24 92 32 88 58 C84 46 76 42 68 44 C60 40 46 42 40 48 C36 50 34 54 32 58 Z" fill={c} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
    case 'neat':
      return <path d="M32 56 C30 30 48 22 62 24 C80 26 92 36 88 56 C86 46 70 38 54 40 C44 42 36 46 32 56 Z" fill={c} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
    case 'straight':
      return <path d="M32 60 C30 32 46 26 60 26 C76 26 90 32 88 60 L88 50 C80 46 40 46 32 50 Z" fill={c} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
    case 'bob':
      return <path d="M32 58 C32 34 46 26 60 26 C74 26 88 34 88 58 C80 44 62 40 52 42 C44 44 36 50 32 58 Z" fill={c} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
    case 'wavy':
      return <path d="M32 58 C30 34 46 26 60 26 C76 26 90 34 88 58 C84 44 70 40 58 42 C48 44 38 48 32 58 Z" fill={c} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
    case 'long':
      return <path d="M32 58 C32 34 46 26 60 26 C74 26 88 34 88 58 C82 44 66 40 60 40 C54 40 38 44 32 58 Z" fill={c} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
    default:
      return null
  }
}

function Outfit({ spec }: { spec: PortraitSpec }) {
  const body = <path d="M22 140 C22 112 38 100 60 100 C82 100 98 112 98 140 Z" fill={spec.outfit} stroke={LINE} strokeWidth="1.6" />
  switch (spec.collar) {
    case 'bow':
      return (
        <g>
          {body}
          <path d="M50 102 L60 116 L70 102" fill="#F4EFE6" stroke={LINE} strokeWidth="1.4" />
          <path d="M48 106 L60 112 L48 118 Z M72 106 L60 112 L72 118 Z" fill={spec.accent} stroke={LINE} strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="60" cy="112" r="2.6" fill={spec.accent} stroke={LINE} strokeWidth="1.2" />
        </g>
      )
    case 'tie':
      return (
        <g>
          {body}
          <path d="M48 101 L60 112 L72 101 L72 140 L48 140 Z" fill="#F4EFE6" stroke={LINE} strokeWidth="1.4" />
          <path d="M57 108 L63 108 L65 136 L60 140 L55 136 Z" fill={spec.accent} stroke={LINE} strokeWidth="1.4" />
          <rect x="74" y="116" width="10" height="5" rx="1" fill="#F4EFE6" stroke={LINE} strokeWidth="1" />
        </g>
      )
    case 'shirt':
      return (
        <g>
          {body}
          <path d="M50 101 L60 112 L56 116 Z M70 101 L60 112 L64 116 Z" fill={spec.outfit} stroke={LINE} strokeWidth="1.4" />
          <line x1="60" y1="112" x2="60" y2="140" stroke={LINE} strokeWidth="1.2" />
          <circle cx="63" cy="122" r="1.4" fill={LINE} />
          <circle cx="63" cy="132" r="1.4" fill={LINE} />
        </g>
      )
    case 'vest':
      return (
        <g>
          <path d="M22 140 C22 112 38 100 60 100 C82 100 98 112 98 140 Z" fill="#F4EFE6" stroke={LINE} strokeWidth="1.6" />
          <path d="M34 140 L36 112 L50 104 L60 124 L70 104 L84 112 L86 140 Z" fill={spec.outfit} stroke={LINE} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M52 101 L60 110 L68 101" fill="#F4EFE6" stroke={LINE} strokeWidth="1.4" />
        </g>
      )
    case 'sweater':
      return (
        <g>
          {body}
          <path d="M50 101 C54 106 66 106 70 101" fill="none" stroke={LINE} strokeWidth="1.4" />
          <path d="M38 126 L46 120 L54 126 L62 120 L70 126 L78 120 L84 126" fill="none" stroke={spec.accent} strokeWidth="3" strokeLinejoin="round" />
        </g>
      )
    case 'blazer':
      return (
        <g>
          {body}
          <path d="M50 101 L60 118 L70 101" fill="#F4EFE6" stroke={LINE} strokeWidth="1.4" />
          <path d="M58 108 L62 108 L63 128 L60 132 L57 128 Z" fill={spec.accent} stroke={LINE} strokeWidth="1.2" />
          <path d="M46 102 L56 124 L48 128 Z M74 102 L64 124 L72 128 Z" fill={spec.outfit} stroke={LINE} strokeWidth="1.4" strokeLinejoin="round" />
        </g>
      )
  }
}

export function StudentPortrait({
  spec,
  className,
  title,
}: {
  spec: PortraitSpec
  className?: string
  title?: string
}) {
  return (
    <svg
      viewBox="0 0 120 140"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <HairBack spec={spec} />
      <Outfit spec={spec} />
      <rect x="54" y="88" width="12" height="14" fill={SKIN} stroke={LINE} strokeWidth="1.4" />
      <circle cx="32" cy="66" r="6" fill={SKIN} stroke={LINE} strokeWidth="1.4" />
      <circle cx="88" cy="66" r="6" fill={SKIN} stroke={LINE} strokeWidth="1.4" />
      <ellipse cx="60" cy="64" rx="28" ry="27" fill={SKIN} stroke={LINE} strokeWidth="1.6" />
      <HairFront spec={spec} />
      <ellipse cx="44" cy="74" rx="6" ry="3.6" fill={BLUSH} opacity="0.75" />
      <ellipse cx="76" cy="74" rx="6" ry="3.6" fill={BLUSH} opacity="0.75" />
      <circle cx="50" cy="66" r="2.4" fill={LINE} />
      {spec.wink ? (
        <path d="M67 66 L73 64 M67 66 L73 68" stroke={LINE} strokeWidth="1.6" strokeLinecap="round" />
      ) : (
        <circle cx="70" cy="66" r="2.4" fill={LINE} />
      )}
      {spec.mole && <circle cx="72" cy="78" r="1" fill={LINE} />}
      <path d="M55 77 C58 80 62 80 65 77" fill="none" stroke={LINE} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
