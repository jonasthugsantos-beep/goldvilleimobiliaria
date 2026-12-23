import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface CinematicIntroProps {
  onComplete: () => void;
  brandName?: string;
}

const INTRO_DURATION_MS = 6000;
const EXIT_START_MS = 5350;

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  onComplete,
  brandName = 'Gold Ville Imóveis',
}) => {
  const [phase, setPhase] = useState<'playing' | 'exiting'>('playing');

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, EXIT_START_MS);

    const endTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      onComplete();
    }, INTRO_DURATION_MS);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(endTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [onComplete]);

  const handleSkip = () => {
    setPhase('exiting');
    window.setTimeout(() => {
      document.body.style.overflow = '';
      onComplete();
    }, 260);
  };

  // Split brand into monumental primary line and refined secondary line
  const cleanName = brandName.trim() || 'Gold Ville Imóveis';
  const words = cleanName.split(/\s+/);
  const lastWord = words.length > 1 ? words[words.length - 1] : '';
  const mainTitle = words.length > 1 ? words.slice(0, -1).join(' ') : cleanName;

  const goldDrawEase = [0.22, 1, 0.36, 1] as const;

  // Deterministic lightweight star/dust particles (GPU transform/opacity only)
  const motes = [
    { left: '12%', top: '22%', size: 2, delay: 0.3, dur: 4.8 },
    { left: '24%', top: '68%', size: 1.5, delay: 1.1, dur: 4.2 },
    { left: '38%', top: '16%', size: 2, delay: 0.7, dur: 5.1 },
    { left: '54%', top: '76%', size: 1.5, delay: 1.6, dur: 4.4 },
    { left: '68%', top: '24%', size: 2.5, delay: 0.4, dur: 5.0 },
    { left: '81%', top: '60%', size: 1.5, delay: 1.3, dur: 4.6 },
    { left: '89%', top: '30%', size: 2, delay: 0.9, dur: 4.9 },
    { left: '18%', top: '44%', size: 1.5, delay: 1.8, dur: 4.5 },
  ];

  return (
    <AnimatePresence>
      <motion.div
        key="gv-cinematic-intro"
        initial={{ opacity: 1 }}
        animate={{
          opacity: phase === 'exiting' ? 0 : 1,
          scale: phase === 'exiting' ? 1.035 : 1,
        }}
        transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden select-none px-4 sm:px-8"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 42%, #131F38 0%, #09101E 48%, #04070F 100%)',
        }}
        aria-label={`Apresentação ${cleanName}`}
      >
        {/* Subtle cinematic twilight horizon glow — completely frameless */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: [0, 0.55, 0.42], scale: [0.85, 1.08, 1] }}
          transition={{ duration: 4.6, ease: 'easeOut' }}
          className="pointer-events-none absolute w-[92vw] max-w-[1100px] h-[52vh] rounded-full blur-[90px]"
          style={{
            background:
              'radial-gradient(circle, rgba(212,175,55,0.20) 0%, rgba(201,162,39,0.06) 45%, transparent 72%)',
            top: '20%',
          }}
        />

        {/* Delicate floating golden dust motes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {motes.map((m, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: [0, 0.65, 0], y: -38 }}
              transition={{
                duration: m.dur,
                delay: m.delay,
                ease: 'easeInOut',
              }}
              style={{
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
              }}
              className="absolute rounded-full bg-[#E9CC70]"
            />
          ))}
        </div>

        {/* Fine architectural stage — NO circle, NO square, NO enclosure */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-6xl">
          {/* REALISTIC ARCHITECTURAL RESIDENCE LINE DRAWING */}
          <div className="w-full max-w-[700px] aspect-[16/7.2] relative mb-4 sm:mb-6">
            <svg
              viewBox="0 0 800 350"
              className="w-full h-full overflow-visible"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="gvGoldStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#9A7A12" />
                  <stop offset="32%" stopColor="#E6C65C" />
                  <stop offset="52%" stopColor="#FFF0B8" />
                  <stop offset="72%" stopColor="#D4AF37" />
                  <stop offset="100%" stopColor="#8F6E10" />
                </linearGradient>

                <linearGradient id="gvGlassGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F8DF8B" stopOpacity="0.48" />
                  <stop offset="55%" stopColor="#D4AF37" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#C9A227" stopOpacity="0.04" />
                </linearGradient>

                <linearGradient id="gvPoolReflection" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
                  <stop offset="50%" stopColor="#E8CB6C" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                </linearGradient>

                <linearGradient id="gvRoofFill" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#0B1220" stopOpacity="0.02" />
                </linearGradient>

                <filter id="gvSoftGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2.6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft ambient interior lighting fading in AFTER walls draw */}
              <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0, 1] }}
                transition={{ duration: 3.8, times: [0, 0.56, 1], ease: 'easeOut' }}
              >
                {/* Upper floor panoramic glass glow */}
                <polygon points="248,136 534,136 534,198 248,198" fill="url(#gvGlassGlow)" />
                {/* Right wing warm interior glow */}
                <polygon points="562,158 672,158 672,262 562,262" fill="url(#gvGlassGlow)" opacity="0.7" />
                {/* Ground double-height living room glass */}
                <polygon points="200,214 452,214 452,292 200,292" fill="url(#gvGlassGlow)" opacity="0.9" />
                {/* Warm recessed roof soffit glow */}
                <polygon points="150,118 594,118 584,126 164,126" fill="url(#gvRoofFill)" />
                {/* Reflection pool shimmer */}
                <polygon points="184,302 520,302 544,328 160,328" fill="url(#gvPoolReflection)" />
              </motion.g>

              {/* Architectural horizon & ground baseline */}
              <motion.line
                x1="36"
                y1="294"
                x2="764"
                y2="294"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1.6"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.85 }}
                transition={{ duration: 1.1, delay: 0.05, ease: goldDrawEase }}
              />

              {/* Subtle lower reflection terrace line */}
              <motion.line
                x1="120"
                y1="302"
                x2="680"
                y2="302"
                stroke="url(#gvGoldStroke)"
                strokeWidth="0.9"
                strokeOpacity="0.5"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.35, ease: goldDrawEase }}
              />

              {/* Left foundation wall & stepped entry */}
              <motion.path
                d="M118 294 L118 228 L178 228 L178 294"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1.8"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.95, delay: 0.25, ease: goldDrawEase }}
              />
              <motion.path
                d="M118 228 L192 204"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1.3"
                strokeOpacity="0.7"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, delay: 0.7, ease: goldDrawEase }}
              />

              {/* Main architectural cantilevered upper slab — signature luxury silhouette */}
              <motion.path
                d="M142 126 L152 108 L596 108 L606 126 L142 126 Z"
                stroke="url(#gvGoldStroke)"
                strokeWidth="2.3"
                strokeLinejoin="round"
                filter="url(#gvSoftGlow)"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.35, delay: 0.35, ease: goldDrawEase }}
              />

              {/* Dramatic modern pitched / floating upper crown */}
              <motion.path
                d="M196 108 L342 46 L552 108"
                stroke="url(#gvGoldStroke)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#gvSoftGlow)"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.25, delay: 0.55, ease: goldDrawEase }}
              />
              {/* Secondary architectural gable fascia */}
              <motion.path
                d="M224 108 L342 58 L524 108"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1.15"
                strokeOpacity="0.65"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.95, delay: 0.85, ease: goldDrawEase }}
              />

              {/* Upper floor structural walls & balcony overhang */}
              <motion.path
                d="M188 126 L188 206 L588 206 L588 126"
                stroke="url(#gvGoldStroke)"
                strokeWidth="2"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.2, delay: 0.8, ease: goldDrawEase }}
              />
              {/* Mid floor horizontal slab */}
              <motion.path
                d="M170 206 L614 206 L614 214 L170 214 Z"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1.6"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, delay: 1.05, ease: goldDrawEase }}
              />

              {/* Ground floor main structure & right wing */}
              <motion.path
                d="M196 214 L196 294 M454 214 L454 294 M556 146 L686 146 L686 294"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.15, delay: 1.0, ease: goldDrawEase }}
              />
              {/* Right wing roof bevel */}
              <motion.path
                d="M556 138 L698 138 L698 148 L556 148"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1.6"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.75, delay: 1.15, ease: goldDrawEase }}
              />

              {/* Upper floor glass curtain wall & vertical mullions */}
              <motion.path
                d="M248 136 L534 136 L534 198 L248 198 Z M318 136 L318 198 M390 136 L390 198 M462 136 L462 198"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1.2"
                strokeOpacity="0.88"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, delay: 1.25, ease: goldDrawEase }}
              />

              {/* Ground floor panoramic sliding doors */}
              <motion.path
                d="M206 220 L446 220 L446 292 M266 220 L266 292 M326 220 L326 292 M386 220 L386 292"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1.15"
                strokeOpacity="0.85"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.0, delay: 1.45, ease: goldDrawEase }}
              />

              {/* Grand pivot entry door & canopy detail */}
              <motion.path
                d="M478 294 L478 228 L534 228 L534 294 M486 262 L492 262"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1.6"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.85, delay: 1.6, ease: goldDrawEase }}
              />

              {/* Right wing tall architectural window */}
              <motion.path
                d="M578 162 L666 162 L666 262 L578 262 Z M622 162 L622 262"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1.15"
                strokeOpacity="0.78"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.85, delay: 1.65, ease: goldDrawEase }}
              />

              {/* Minimalist reflection pool perspective lines */}
              <motion.path
                d="M184 302 L160 328 L544 328 L520 302"
                stroke="url(#gvGoldStroke)"
                strokeWidth="1"
                strokeOpacity="0.52"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, delay: 1.75, ease: goldDrawEase }}
              />

              {/* Delicate architectural water ripple highlights */}
              <motion.path
                d="M235 312 L345 312 M375 318 L485 318 M205 321 L295 321"
                stroke="url(#gvGoldStroke)"
                strokeWidth="0.75"
                strokeOpacity="0.45"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 0.7, 0.35] }}
                transition={{ duration: 1.1, delay: 2.0, ease: goldDrawEase }}
              />

              {/* Subtle drafting crosshair ticks near gable apex (architectural authenticity) */}
              <motion.g
                stroke="#D4AF37"
                strokeWidth="0.8"
                strokeOpacity="0.45"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.65, 0.25] }}
                transition={{ duration: 2.0, delay: 1.1 }}
              >
                <line x1="342" y1="24" x2="342" y2="38" />
                <line x1="335" y1="31" x2="349" y2="31" />
                <line x1="142" y1="92" x2="142" y2="102" />
                <line x1="606" y1="92" x2="606" y2="102" />
              </motion.g>

              {/* Soft light sheen sweeping left-to-right across the finished roof */}
              <motion.circle
                r="3.2"
                fill="#FFF4C8"
                filter="url(#gvSoftGlow)"
                initial={{ cx: 142, cy: 108, opacity: 0 }}
                animate={{
                  cx: [142, 342, 606],
                  cy: [108, 46, 108],
                  opacity: [0, 0.95, 0],
                }}
                transition={{ duration: 1.8, delay: 2.15, ease: 'easeInOut' }}
              />
            </svg>
          </div>

          {/* MONUMENTAL SITE NAME — PURE OPEN TYPOGRAPHY, NO CIRCLE OR SQUARE */}
          <div className="text-center w-full overflow-visible">
            {/* Primary massive title with silky metallic reveal */}
            <div
              className="relative inline-flex flex-wrap items-baseline justify-center gap-x-[0.26em] overflow-hidden pb-1"
              style={{
                filter: 'drop-shadow(0 8px 28px rgba(212, 175, 55, 0.24))',
              }}
            >
              {mainTitle.split(' ').map((word, wIdx) => (
                <span key={wIdx} className="inline-flex overflow-hidden">
                  {word.split('').map((char, cIdx) => {
                    const globalDelay = 2.0 + (wIdx * 5 + cIdx) * 0.085;
                    return (
                      <motion.span
                        key={cIdx}
                        initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        transition={{
                          duration: 0.72,
                          delay: globalDelay,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="font-editorial font-bold uppercase tracking-[0.12em] leading-[0.98] inline-block text-transparent bg-clip-text"
                        style={{
                          fontSize: 'clamp(2.55rem, 9.6vw, 7.2rem)',
                          backgroundImage:
                            'linear-gradient(180deg, #FFF3C4 0%, #E6C458 46%, #B88F1A 100%)',
                        }}
                      >
                        {char}
                      </motion.span>
                    );
                  })}
                </span>
              ))}
            </div>

            {/* Golden horizontal hairline unfolding smoothly */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 1.05, delay: 3.15, ease: goldDrawEase }}
              className="mx-auto mt-2 sm:mt-3 h-px w-[min(78vw,520px)] origin-center"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, #C9A227 25%, #FFF0B8 50%, #C9A227 75%, transparent 100%)',
              }}
            />

            {/* Secondary grand word: IMÓVEIS */}
            {lastWord && (
              <motion.p
                initial={{ opacity: 0, letterSpacing: '0.68em', y: 10 }}
                animate={{ opacity: 1, letterSpacing: '0.46em', y: 0 }}
                transition={{ duration: 0.95, delay: 3.35, ease: goldDrawEase }}
                className="font-editorial uppercase text-[#F1E6C4] font-normal mt-2.5 sm:mt-3.5 pl-[0.46em]"
                style={{
                  fontSize: 'clamp(1.05rem, 3.1vw, 2.35rem)',
                  textShadow: '0 4px 24px rgba(201, 162, 39, 0.22)',
                }}
              >
                {lastWord}
              </motion.p>
            )}

            {/* Discreet verified heritage line */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 0.85, y: 0 }}
              transition={{ duration: 0.8, delay: 4.0, ease: 'easeOut' }}
              className="mt-4 sm:mt-5 text-[11px] sm:text-xs uppercase tracking-[0.28em] text-[#D4AF37]/90 font-medium"
            >
              Desde 1988 · Barueri &amp; Alphaville · CRECI-SP 69.322
            </motion.p>
          </div>
        </div>

        {/* Minimal progress sweep hairline at very bottom edge */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: INTRO_DURATION_MS / 1000, ease: 'linear' }}
          className="fixed bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#8F6E10] via-[#F2D574] to-[#C9A227]"
        />

        {/* Quiet skip button — plain text, accessible */}
        <motion.button
          type="button"
          onClick={handleSkip}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.72 }}
          whileHover={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.4 }}
          className="fixed bottom-5 right-5 sm:bottom-7 sm:right-8 text-[11px] sm:text-xs uppercase tracking-[0.22em] text-slate-300 hover:text-[#F3D98B] px-3 py-2 cursor-pointer transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]"
        >
          Pular →
        </motion.button>
      </motion.div>
    </AnimatePresence>
  );
};
