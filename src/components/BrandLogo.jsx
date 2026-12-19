import { motion } from 'framer-motion'

export default function BrandLogo({ size = 'md', showSubtitle = false }) {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 52 : 40
  const textClass =
    size === 'sm'
      ? 'text-xl'
      : size === 'lg'
      ? 'text-3xl md:text-4xl'
      : 'text-2xl md:text-[26px]'

  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      <motion.div
        whileHover={{ rotate: 12, scale: 1.06 }}
        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        className="relative shrink-0"
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_0_12px_rgba(212,175,55,0.35)]"
        >
          <defs>
            <linearGradient id="nm-gold" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D4AF37" />
              <stop offset="50%" stopColor="#F3D578" />
              <stop offset="100%" stopColor="#B8912A" />
            </linearGradient>
          </defs>
          {/* Outer luxury ring */}
          <circle cx="32" cy="32" r="28" stroke="url(#nm-gold)" strokeWidth="2" />
          <circle cx="32" cy="32" r="23.5" stroke="url(#nm-gold)" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.7" />
          {/* Crown / Star */}
          <path
            d="M32 7.5L33.6 11.4L37.8 11.7L34.6 14.3L35.6 18.3L32 16.1L28.4 18.3L29.4 14.3L26.2 11.7L30.4 11.4L32 7.5Z"
            fill="url(#nm-gold)"
          />
          {/* Architectural Monogram N */}
          <path
            d="M21 45V21L43 45V21"
            stroke="url(#nm-gold)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>

      <div className="leading-none">
        <div className={`font-display font-semibold tracking-wide gold-text ${textClass}`}>
          NuriMehmoncik
        </div>
        {showSubtitle && (
          <div className="text-[9px] uppercase tracking-[0.28em] text-gold/80 mt-0.5 font-body">
            5★ Luxury Hotel &amp; PMS
          </div>
        )}
      </div>
    </div>
  )
}
