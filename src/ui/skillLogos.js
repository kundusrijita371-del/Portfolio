export const SKILL_LOGOS = {
  C: `<svg viewBox="0 0 64 64" aria-hidden="true" class="skill-logo-svg">
    <path d="M32 4 56 18v28L32 60 8 46V18L32 4Z" fill="#5C6BC0" stroke="#432c24" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M44 24a14 14 0 1 0 0 16" fill="none" stroke="#fff" stroke-width="7.5" stroke-linecap="round"/>
  </svg>`,

  'C++': `<svg viewBox="0 0 64 64" aria-hidden="true" class="skill-logo-svg">
    <path d="M32 4 56 18v28L32 60 8 46V18L32 4Z" fill="#00599C" stroke="#432c24" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M36 24a13 13 0 1 0 0 16" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M43 28v8M39 32h8M52 28v8M48 32h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  JS: `<svg viewBox="0 0 64 64" aria-hidden="true" class="skill-logo-svg">
    <rect x="6" y="6" width="52" height="52" rx="8" fill="#F7DF1E" stroke="#432c24" stroke-width="2.5"/>
    <text x="50" y="49" text-anchor="end" font-family="Quicksand, sans-serif" font-weight="800" font-size="28" fill="#222">JS</text>
  </svg>`,

  Ht: `<svg viewBox="0 0 64 64" aria-hidden="true" class="skill-logo-svg">
    <path d="M10 6h44l-4 44-18 8-18-8L10 6Z" fill="#E34F26" stroke="#432c24" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M32 10h18l-3 36-15 6.5V10Z" fill="#EF652A"/>
    <path d="M19 18h26l-1 6H25l.8 7H43l-1.5 16L32 50l-9.5-3-.6-7h6l.4 3 3.7 1.2 3.7-1.2.6-6H20l-1-19Z" fill="#fff"/>
  </svg>`,

  Cs: `<svg viewBox="0 0 64 64" aria-hidden="true" class="skill-logo-svg">
    <path d="M10 6h44l-4 44-18 8-18-8L10 6Z" fill="#1572B6" stroke="#432c24" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M32 10h18l-3 36-15 6.5V10Z" fill="#33A9DC"/>
    <path d="M19 18h26l-.8 6H25l.5 6h18l-1.5 17-10 3-10-3-.6-7h6l.3 3 4.3 1.3 4.2-1.3.5-7H20l-1-6h18l.3-4H19v-6Z" fill="#fff"/>
  </svg>`,

  Fg: `<svg viewBox="0 0 64 64" aria-hidden="true" class="skill-logo-svg">
    <path d="M22 6h10v18H22a9 9 0 0 1 0-18Z" fill="#F24E1E" stroke="#432c24" stroke-width="2"/>
    <path d="M32 6h10a9 9 0 0 1 0 18H32V6Z" fill="#FF7262" stroke="#432c24" stroke-width="2"/>
    <path d="M22 24h10v18H22a9 9 0 0 1 0-18Z" fill="#A259FF" stroke="#432c24" stroke-width="2"/>
    <circle cx="41" cy="33" r="9" fill="#1ABCFE" stroke="#432c24" stroke-width="2"/>
    <path d="M22 42h10v9a9 9 0 1 1-9-9Z" fill="#0ACF83" stroke="#432c24" stroke-width="2"/>
  </svg>`,

  Cv: `<svg viewBox="0 0 64 64" aria-hidden="true" class="skill-logo-svg">
    <defs>
      <linearGradient id="canvaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#00C4CC"/>
        <stop offset="100%" stop-color="#7D2AE8"/>
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="26" fill="url(#canvaGrad)" stroke="#432c24" stroke-width="2.5"/>
    <text x="32" y="40" text-anchor="middle" font-family="Caveat, cursive, sans-serif" font-weight="700" font-size="25" fill="#fff">Canva</text>
  </svg>`,

  Gt: `<svg viewBox="0 0 64 64" aria-hidden="true" class="skill-logo-svg">
    <rect x="13" y="13" width="38" height="38" rx="7" transform="rotate(45 32 32)" fill="#F05032" stroke="#432c24" stroke-width="2.5"/>
    <path d="M26 20l14 14M32 26v14" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="26" cy="20" r="3.5" fill="#fff"/>
    <circle cx="32" cy="26" r="3.5" fill="#fff"/>
    <circle cx="40" cy="34" r="3.5" fill="#fff"/>
    <circle cx="32" cy="40" r="3.5" fill="#fff"/>
  </svg>`,

  Gh: `<svg viewBox="0 0 64 64" aria-hidden="true" class="skill-logo-svg">
    <circle cx="32" cy="32" r="26" fill="#24292E" stroke="#432c24" stroke-width="2.5"/>
    <path d="M32 14c-10 0-18 8-18 18 0 8 5.2 14.8 12.3 17.2.9.2 1.2-.4 1.2-.9v-3c-5 1.1-6.1-2.4-6.1-2.4-.8-2.1-2-2.6-2-2.6-1.6-1.1.1-1.1.1-1.1 1.8.1 2.8 1.9 2.8 1.9 1.6 2.8 4.2 2 5.2 1.5.2-1.2.6-2 1.1-2.4-4-.5-8.2-2-8.2-8.9 0-2 .7-3.6 1.8-4.8-.2-.5-.8-2.3.2-4.7 0 0 1.5-.5 4.9 1.8 1.4-.4 3-.6 4.5-.6s3.1.2 4.5.6c3.4-2.3 4.9-1.8 4.9-1.8 1 2.4.4 4.2.2 4.7 1.1 1.2 1.8 2.8 1.8 4.8 0 6.9-4.2 8.4-8.2 8.9.6.5 1.2 1.6 1.2 3.3v4.9c0 .5.3 1.1 1.2.9C44.8 46.8 50 40 50 32c0-10-8-18-18-18Z" fill="#fff"/>
  </svg>`,

  Sb: `<svg viewBox="0 0 64 64" aria-hidden="true" class="skill-logo-svg">
    <path d="M36 56c-1.5 1.9-4.5.9-4.5-1.5V35h20.3c2.4 0 3.7 2.8 2.2 4.7L36 56Z" fill="#3ECF8E" stroke="#432c24" stroke-width="2" stroke-linejoin="round"/>
    <path d="M28 8c1.5-1.9 4.5-.9 4.5 1.5V29H12.2c-2.4 0-3.7-2.8-2.2-4.7L28 8Z" fill="#24B47E" stroke="#432c24" stroke-width="2" stroke-linejoin="round"/>
  </svg>`,
};
