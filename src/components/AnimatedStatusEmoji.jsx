import React from 'react';

/**
 * Expressive 3D glossy animated emojis inspired by Microsoft Teams / WhatsApp animated stickers.
 * Self-contained 60fps SVG+CSS animations — works offline & on all mobile/desktop browsers.
 * Variants: 'popper' (🎉) | 'party' (🥳) | 'cool' (😎) | 'waiting' (🥺) | 'nervous' (😰) | 'sad' (😢) | 'cry' (😭) | 'angry' (😡)
 */
export const AnimatedStatusEmoji = ({ variant = 'party', className = 'w-14 h-14 sm:w-16 sm:h-16' }) => {
  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
      <style>{`
        @keyframes fluentBounce {
          0%, 100% { transform: translateY(0) scale(1); }
          40% { transform: translateY(-4px) scale(1.06, 0.96); }
          65% { transform: translateY(1px) scale(0.97, 1.04); }
        }
        @keyframes fluentPopperKick {
          0%, 100% { transform: rotate(-6deg) scale(1); }
          30% { transform: rotate(-16deg) scale(0.9); }
          55% { transform: rotate(6deg) scale(1.12); }
        }
        @keyframes burstShootA {
          0%, 15% { transform: translate(0, 0) scale(0.2); opacity: 0; }
          35% { opacity: 1; }
          100% { transform: translate(16px, -18px) rotate(120deg) scale(1.1); opacity: 0; }
        }
        @keyframes burstShootB {
          0%, 20% { transform: translate(0, 0) scale(0.2); opacity: 0; }
          40% { opacity: 1; }
          100% { transform: translate(22px, -4px) rotate(-140deg) scale(1); opacity: 0; }
        }
        @keyframes burstShootC {
          0%, 10% { transform: translate(0, 0) scale(0.2); opacity: 0; }
          35% { opacity: 1; }
          100% { transform: translate(6px, -22px) rotate(90deg) scale(1.05); opacity: 0; }
        }
        @keyframes hornBlow {
          0%, 100% { transform: scaleX(0.75) rotate(0deg); }
          45% { transform: scaleX(1.22) rotate(-7deg); }
        }
        @keyframes sobTremble {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          20% { transform: translate(-1.5px, 1px) rotate(-3deg); }
          40% { transform: translate(1.5px, -1px) rotate(3deg); }
          60% { transform: translate(-1.5px, 1.5px) rotate(-2deg); }
          80% { transform: translate(1.5px, 0px) rotate(2deg); }
        }
        @keyframes nervousJitter {
          0%, 100% { transform: translate(0, 0); }
          25% { transform: translate(-1px, 0.5px); }
          50% { transform: translate(1px, -0.5px); }
          75% { transform: translate(-0.8px, -0.5px); }
        }
        @keyframes eyesDart {
          0%, 100% { transform: translateX(0); }
          30% { transform: translateX(-2px); }
          70% { transform: translateX(2px); }
        }
        @keyframes angryShake {
          0%, 100% { transform: translate(0, 0) scale(1) rotate(0deg); }
          15% { transform: translate(-2px, -1px) scale(1.04) rotate(-3deg); }
          30% { transform: translate(2px, 1px) scale(1.06) rotate(3deg); }
          45% { transform: translate(-2px, 1px) scale(1.05) rotate(-2deg); }
          60% { transform: translate(2px, -1px) scale(1.06) rotate(2deg); }
          75% { transform: translate(-1px, 0px) scale(1.02) rotate(-1deg); }
        }
        @keyframes steamRise {
          0% { transform: translateY(4px) scale(0.5); opacity: 0; }
          35% { opacity: 0.9; }
          100% { transform: translateY(-16px) scale(1.3); opacity: 0; }
        }
        @keyframes tearStream {
          0% { stroke-dashoffset: 24; opacity: 0.95; }
          70% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: -16; opacity: 0.7; }
        }
        @keyframes singleTearDrop {
          0% { transform: translateY(0) scale(0.5); opacity: 0; }
          30% { transform: translateY(2px) scale(1); opacity: 1; }
          85% { transform: translateY(15px) scale(0.95); opacity: 0.95; }
          100% { transform: translateY(20px) scale(0.6); opacity: 0; }
        }
        @keyframes mouthCryPulse {
          0%, 100% { transform: scaleY(0.92); }
          50% { transform: scaleY(1.12); }
        }
        @keyframes coolNod {
          0%, 100% { transform: translateY(0) rotate(-3deg) scale(1); }
          50% { transform: translateY(-4px) rotate(4deg) scale(1.06); }
        }
        @keyframes lensGleam {
          0% { transform: translateX(-28px) skewX(-20deg); opacity: 0; }
          35% { opacity: 0.75; }
          65% { transform: translateX(34px) skewX(-20deg); opacity: 0; }
          100% { transform: translateX(34px) skewX(-20deg); opacity: 0; }
        }
        @keyframes waitingTilt {
          0%, 100% { transform: translateY(0) rotate(-4deg) scale(1); }
          50% { transform: translateY(-3px) rotate(5deg) scale(1.05); }
        }
        @keyframes eyeSparklePulse {
          0%, 100% { transform: scale(0.85); opacity: 0.7; }
          50% { transform: scale(1.25); opacity: 1; }
        }
        @keyframes eyeBlinkWait {
          0%, 88%, 100% { transform: scaleY(1); }
          94% { transform: scaleY(0.15); }
        }
      `}</style>

      {/* 1. PARTY POPPER 🎉 */}
      {variant === 'popper' && (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible drop-shadow-[0_6px_12px_rgba(16,185,129,0.35)]">
          <defs>
            <linearGradient id="popperCone" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
            <linearGradient id="coneStripe" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>

          <g style={{ transformOrigin: '24px 44px', animation: 'fluentPopperKick 1.4s ease-in-out infinite' }}>
            <path d="M12 52 L24 22 L42 40 Z" fill="url(#popperCone)" stroke="#fde68a" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M19 34 L30 45 L34 41 L21 29 Z" fill="url(#coneStripe)" opacity="0.9" />
            <path d="M15 44 L23 48 L26 46 L17 40 Z" fill="#06b6d4" opacity="0.9" />
            <ellipse cx="33" cy="31" rx="12" ry="5" transform="rotate(45 33 31)" fill="#7c2d12" stroke="#fed7aa" strokeWidth="1.5" />
          </g>

          <g style={{ transformOrigin: '34px 30px', animation: 'burstShootA 1.4s ease-out infinite' }}>
            <path d="M34 28 Q40 20 46 22" stroke="#10b981" strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="46" cy="18" r="2.6" fill="#fde047" />
          </g>
          <g style={{ transformOrigin: '36px 32px', animation: 'burstShootB 1.4s ease-out infinite' }}>
            <path d="M36 30 Q45 32 50 26" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" fill="none" />
            <rect x="47" y="33" width="4.5" height="4.5" rx="1" fill="#38bdf8" />
          </g>
          <g style={{ transformOrigin: '32px 26px', animation: 'burstShootC 1.4s ease-out infinite' }}>
            <polygon points="34,14 36,19 41,19 37,22 38,27 34,24 30,27 31,22 27,19 32,19" fill="#facc15" />
            <circle cx="25" cy="14" r="2.2" fill="#a855f7" />
          </g>
        </svg>
      )}

      {/* 2. PARTYING / HAPPY FACE 🥳 */}
      {variant === 'party' && (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible drop-shadow-[0_6px_12px_rgba(250,204,21,0.3)]">
          <defs>
            <radialGradient id="faceGoldParty" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ea580c" />
            </radialGradient>
            <linearGradient id="hatGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>

          <g style={{ transformOrigin: '32px 36px', animation: 'fluentBounce 1.5s ease-in-out infinite' }}>
            <circle cx="32" cy="36" r="22" fill="url(#faceGoldParty)" />
            <ellipse cx="25" cy="24" rx="9" ry="4" fill="#ffffff" opacity="0.28" transform="rotate(-18 25 24)" />

            <path d="M18 19 L27 3 L37 18 Z" fill="url(#hatGrad)" stroke="#bae6fd" strokeWidth="1" strokeLinejoin="round" />
            <path d="M22 13 L33 13" stroke="#ec4899" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="27" cy="3.5" r="3" fill="#f43f5e" />

            <path d="M20 34 Q23 30 26 34" stroke="#451a03" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M36 33 Q39 29 42 33" stroke="#451a03" strokeWidth="2.8" strokeLinecap="round" fill="none" />

            <ellipse cx="19" cy="40" rx="4" ry="2.4" fill="#fb7185" opacity="0.55" />
            <ellipse cx="43" cy="40" rx="4" ry="2.4" fill="#fb7185" opacity="0.55" />

            <circle cx="32" cy="45" r="3.2" fill="#7c2d12" />
            <g style={{ transformOrigin: '33px 45px', animation: 'hornBlow 1.2s ease-in-out infinite' }}>
              <path d="M34 45 L53 41 L53 46 L34 46 Z" fill="#10b981" stroke="#a7f3d0" strokeWidth="0.8" />
              <circle cx="53" cy="43.5" r="3.5" fill="#ec4899" />
            </g>
          </g>

          <circle cx="53" cy="22" r="2.4" fill="#fde047" style={{ animation: 'burstShootA 1.5s ease-out infinite' }} />
          <circle cx="12" cy="26" r="2.2" fill="#38bdf8" style={{ animation: 'burstShootC 1.5s ease-out infinite' }} />
        </svg>
      )}

      {/* 3. NERVOUS / ANXIOUS SWEATING FACE 😰 (NEARING TARGET) */}
      {variant === 'nervous' && (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible drop-shadow-[0_6px_12px_rgba(245,158,11,0.35)]">
          <defs>
            <linearGradient id="nervousFaceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93c5fd" />
              <stop offset="42%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="sweatGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>

          <g style={{ transformOrigin: '32px 34px', animation: 'nervousJitter 0.55s ease-in-out infinite' }}>
            <circle cx="32" cy="34" r="22" fill="url(#nervousFaceGrad)" />
            <ellipse cx="24" cy="21" rx="8" ry="3.5" fill="#ffffff" opacity="0.25" transform="rotate(-15 24 21)" />

            {/* High Worried Eyebrows */}
            <path d="M17 24 Q21 20 26 22" stroke="#1e293b" strokeWidth="2.3" strokeLinecap="round" fill="none" />
            <path d="M47 24 Q43 20 38 22" stroke="#1e293b" strokeWidth="2.3" strokeLinecap="round" fill="none" />

            {/* Wide Anxious Eyes + Darting Pupils */}
            <circle cx="23" cy="32" r="4.8" fill="#ffffff" />
            <circle cx="41" cy="32" r="4.8" fill="#ffffff" />
            <g style={{ animation: 'eyesDart 1.8s ease-in-out infinite' }}>
              <circle cx="23" cy="32" r="2.2" fill="#0f172a" />
              <circle cx="41" cy="32" r="2.2" fill="#0f172a" />
            </g>

            {/* Wavy Nervous Mouth */}
            <path
              d="M21 45 Q25 41 29 45 Q32 48 35 45 Q39 41 43 45"
              stroke="#451a03"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />

            {/* Sliding Sweat Drop on Temple */}
            <path
              d="M49 20 C49 20 44.5 26.5 44.5 30 A4.5 4.5 0 0 0 53.5 30 C53.5 26.5 49 20 49 20 Z"
              fill="url(#sweatGrad)"
              stroke="#bae6fd"
              strokeWidth="0.8"
              style={{ animation: 'singleTearDrop 1.3s ease-in infinite' }}
            />
          </g>
        </svg>
      )}

      {/* 4. CRYING / MAX REACHED 😢 */}
      {variant === 'sad' && (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible drop-shadow-[0_6px_12px_rgba(244,63,94,0.35)]">
          <defs>
            <radialGradient id="faceGoldSad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="60%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#dc2626" />
            </radialGradient>
            <linearGradient id="tearGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>

          <g style={{ transformOrigin: '32px 34px', animation: 'sobTremble 1.6s ease-in-out infinite' }}>
            <circle cx="32" cy="34" r="22" fill="url(#faceGoldSad)" />
            <ellipse cx="25" cy="22" rx="9" ry="4" fill="#ffffff" opacity="0.24" transform="rotate(-18 25 22)" />

            <path d="M18 25 Q22 23 26 21" stroke="#451a03" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M46 25 Q42 23 38 21" stroke="#451a03" strokeWidth="2.4" strokeLinecap="round" fill="none" />

            <ellipse cx="23" cy="32" rx="3.2" ry="4" fill="#291203" />
            <circle cx="22" cy="30.5" r="1.2" fill="#ffffff" />
            <ellipse cx="41" cy="32" rx="3.2" ry="4" fill="#291203" />
            <circle cx="40" cy="30.5" r="1.2" fill="#ffffff" />

            <path d="M24 46 Q32 39 40 46" stroke="#451a03" strokeWidth="2.8" strokeLinecap="round" fill="none" />

            <path
              d="M21 36 C21 36 17 41 17 44 A4 4 0 0 0 25 44 C25 41 21 36 21 36 Z"
              fill="url(#tearGrad)"
              style={{ animation: 'singleTearDrop 1.4s ease-in infinite' }}
            />
          </g>
        </svg>
      )}

      {/* 5. LOUDLY CRYING 😭 (EXCEEDED TARGET) */}
      {variant === 'cry' && (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible drop-shadow-[0_6px_14px_rgba(244,63,94,0.45)]">
          <defs>
            <radialGradient id="faceGoldCry" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="58%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#be123c" />
            </radialGradient>
            <linearGradient id="waterfallTear" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>

          <g style={{ transformOrigin: '32px 34px', animation: 'sobTremble 0.9s ease-in-out infinite' }}>
            <circle cx="32" cy="34" r="22" fill="url(#faceGoldCry)" />
            <ellipse cx="25" cy="21" rx="8.5" ry="3.5" fill="#ffffff" opacity="0.26" transform="rotate(-18 25 21)" />

            <path
              d="M21 31 L18 55"
              stroke="url(#waterfallTear)"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeDasharray="10 4"
              style={{ animation: 'tearStream 0.65s linear infinite' }}
            />
            <path
              d="M43 31 L46 55"
              stroke="url(#waterfallTear)"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeDasharray="10 4"
              style={{ animation: 'tearStream 0.65s linear infinite' }}
            />

            <path d="M17 26 L25 30 L17 33" stroke="#451a03" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M47 26 L39 30 L47 33" stroke="#451a03" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />

            <g style={{ transformOrigin: '32px 45px', animation: 'mouthCryPulse 0.45s ease-in-out infinite' }}>
              <path d="M24 48 C24 39 40 39 40 48 C40 52 24 52 24 48 Z" fill="#7f1d1d" stroke="#451a03" strokeWidth="1.5" />
              <path d="M28 50 Q32 47 36 50" fill="#fb7185" />
            </g>

            <circle cx="15" cy="57" r="2.2" fill="#38bdf8" style={{ animation: 'singleTearDrop 0.8s ease-out infinite' }} />
            <circle cx="49" cy="57" r="2.2" fill="#38bdf8" style={{ animation: 'singleTearDrop 0.8s ease-out 0.3s infinite' }} />
          </g>
        </svg>
      )}

      {/* 6. FURIOUS ANGRY FACE 😡 (DOUBLE THE TARGET!) */}
      {variant === 'angry' && (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible drop-shadow-[0_6px_16px_rgba(239,68,68,0.6)]">
          <defs>
            <radialGradient id="angryFaceGrad" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="48%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
          </defs>

          {/* Rising Steam Puffs from Head */}
          <g style={{ animation: 'steamRise 1.1s ease-out infinite' }}>
            <circle cx="13" cy="18" r="4" fill="#fca5a5" opacity="0.65" />
            <circle cx="9" cy="11" r="2.8" fill="#fecaca" opacity="0.5" />
          </g>
          <g style={{ animation: 'steamRise 1.1s ease-out 0.45s infinite' }}>
            <circle cx="51" cy="18" r="4" fill="#fca5a5" opacity="0.65" />
            <circle cx="55" cy="11" r="2.8" fill="#fecaca" opacity="0.5" />
          </g>

          <g style={{ transformOrigin: '32px 34px', animation: 'angryShake 0.45s ease-in-out infinite' }}>
            {/* Fiery Red 3D Face */}
            <circle cx="32" cy="34" r="22" fill="url(#angryFaceGrad)" />
            <ellipse cx="24" cy="21" rx="8" ry="3.2" fill="#ffffff" opacity="0.2" transform="rotate(-18 24 21)" />

            {/* Fierce V-Shaped Angry Brows */}
            <path d="M16 25 L28 31" stroke="#2a0404" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M48 25 L36 31" stroke="#2a0404" strokeWidth="3.5" strokeLinecap="round" />

            {/* Furious Glowing Eyes */}
            <circle cx="22.5" cy="34" r="3.4" fill="#2a0404" />
            <circle cx="21.5" cy="33" r="1.1" fill="#fef08a" />
            <circle cx="41.5" cy="34" r="3.4" fill="#2a0404" />
            <circle cx="40.5" cy="33" r="1.1" fill="#fef08a" />

            {/* Clenched Gritting Teeth / Scowl */}
            <path
              d="M21 47 Q32 40 43 47"
              stroke="#2a0404"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M24 46.5 L40 46.5" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
          </g>
        </svg>
      )}

      {/* 7. COOL SMILE WITH SUNGLASSES / COOLERS 😎 (CARRIED FORWARD!) */}
      {variant === 'cool' && (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible drop-shadow-[0_6px_14px_rgba(16,185,129,0.4)]">
          <defs>
            <radialGradient id="coolFaceGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="58%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ea580c" />
            </radialGradient>
            <linearGradient id="lensGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
            <clipPath id="coolLensesClip">
              <rect x="11" y="22" width="19" height="13" rx="4.5" />
              <rect x="34" y="22" width="19" height="13" rx="4.5" />
            </clipPath>
          </defs>

          <g style={{ transformOrigin: '32px 34px', animation: 'coolNod 1.8s ease-in-out infinite' }}>
            <circle cx="32" cy="34" r="22" fill="url(#coolFaceGrad)" />
            <ellipse cx="25" cy="19" rx="8" ry="3" fill="#ffffff" opacity="0.25" transform="rotate(-15 25 19)" />

            {/* Sunglasses Frame & Lenses */}
            <path d="M9 24 L55 24" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
            <rect x="11" y="22" width="19" height="13" rx="4.5" fill="url(#lensGrad)" stroke="#334155" strokeWidth="1.4" />
            <rect x="34" y="22" width="19" height="13" rx="4.5" fill="url(#lensGrad)" stroke="#334155" strokeWidth="1.4" />

            {/* Animated Sweep Shine Across Coolers */}
            <g clipPath="url(#coolLensesClip)">
              <rect
                x="14"
                y="20"
                width="8"
                height="18"
                fill="#ffffff"
                opacity="0.7"
                style={{ animation: 'lensGleam 2.2s ease-in-out infinite' }}
              />
            </g>

            {/* Rosy Cheeks & Big Confident Smile */}
            <ellipse cx="18" cy="40" rx="3.8" ry="2.2" fill="#fb7185" opacity="0.45" />
            <ellipse cx="46" cy="40" rx="3.8" ry="2.2" fill="#fb7185" opacity="0.45" />
            <path d="M22 41 Q32 51 42 41" stroke="#451a03" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M25 42.5 Q32 48.5 39 42.5 Z" fill="#ffffff" opacity="0.9" />
          </g>
        </svg>
      )}

      {/* 8. HOPEFUL WAITING FACE 🥺 (PENDING CARRY-FORWARD) */}
      {variant === 'waiting' && (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible drop-shadow-[0_6px_14px_rgba(34,211,238,0.35)]">
          <defs>
            <radialGradient id="waitingFaceGrad" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="60%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
          </defs>

          <g style={{ transformOrigin: '32px 34px', animation: 'waitingTilt 2.2s ease-in-out infinite' }}>
            {/* Glossy 3D Face Sphere */}
            <circle cx="32" cy="34" r="22" fill="url(#waitingFaceGrad)" />
            <ellipse cx="25" cy="19" rx="8" ry="3.2" fill="#ffffff" opacity="0.26" transform="rotate(-15 25 19)" />

            {/* Soft Hopeful Eyebrows */}
            <path d="M17 22 Q21 19 26 21" stroke="#78350f" strokeWidth="2.1" strokeLinecap="round" fill="none" />
            <path d="M47 22 Q43 19 38 21" stroke="#78350f" strokeWidth="2.1" strokeLinecap="round" fill="none" />

            {/* Big Shimmering Puppy/Hopeful Waiting Eyes */}
            <g style={{ transformOrigin: '32px 31px', animation: 'eyeBlinkWait 3.4s ease-in-out infinite' }}>
              <circle cx="22.5" cy="31" r="6" fill="#1e1b18" />
              <circle cx="41.5" cy="31" r="6" fill="#1e1b18" />

              {/* Large Glossy Eye Highlights + Animated Twinkle */}
              <g style={{ transformOrigin: '20.5px 29px', animation: 'eyeSparklePulse 1.6s ease-in-out infinite' }}>
                <circle cx="20.5" cy="28.5" r="2.4" fill="#ffffff" />
                <circle cx="24.5" cy="33" r="1.2" fill="#e0f2fe" />
              </g>
              <g style={{ transformOrigin: '39.5px 29px', animation: 'eyeSparklePulse 1.6s ease-in-out 0.3s infinite' }}>
                <circle cx="39.5" cy="28.5" r="2.4" fill="#ffffff" />
                <circle cx="43.5" cy="33" r="1.2" fill="#e0f2fe" />
              </g>
            </g>

            {/* Rosy Blushing Cheeks */}
            <ellipse cx="17" cy="39" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.55" />
            <ellipse cx="47" cy="39" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.55" />

            {/* Cute Eager / Anticipating Smile */}
            <path d="M27 43 Q32 47.5 37 43" stroke="#451a03" strokeWidth="2.6" strokeLinecap="round" fill="none" />

            {/* Little Hopeful Floating Sparkle */}
            <polygon
              points="52,13 53.5,16.5 57,17 54.2,19.3 55,23 52,21 49,23 49.8,19.3 47,17 50.5,16.5"
              fill="#38bdf8"
              style={{ transformOrigin: '52px 18px', animation: 'eyeSparklePulse 1.5s ease-in-out infinite' }}
            />
          </g>
        </svg>
      )}
    </div>
  );
};
