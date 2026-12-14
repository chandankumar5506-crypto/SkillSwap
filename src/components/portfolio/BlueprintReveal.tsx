import { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface BlueprintRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

/**
 * Sharp dark-mode wireframe-to-solid reveal:
 * Sketches yellow (#FACC15) & white hairline border guides and '+' crosshairs first,
 * then crystallizes the solid rectangular panel cleanly.
 */
export function BlueprintReveal({
  children,
  className = '',
  delay = 0,
  immediate = false,
}: BlueprintRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={`relative ${className}`}>{children}</div>;
  }

  const triggerProps = immediate
    ? { initial: 'hidden', animate: 'visible' }
    : {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, amount: 0.08 },
      };

  return (
    <motion.div {...triggerProps} className={`relative ${className}`}>
      {/* Sharp Rectangular Wireframe Blueprint Overlay */}
      <motion.div
        aria-hidden="true"
        variants={{
          hidden: { opacity: 1 },
          visible: {
            opacity: 0,
            transition: { duration: 0.35, delay: delay + 0.42, ease: 'easeOut' },
          },
        }}
        className="pointer-events-none absolute -inset-px z-30 overflow-hidden"
      >
        <motion.div
          variants={{
            hidden: { scaleX: 0 },
            visible: {
              scaleX: 1,
              transition: { duration: 0.32, delay, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className="absolute inset-x-0 top-0 h-[1.5px] origin-left bg-gradient-to-r from-[#FACC15] via-white/80 to-[#FACC15]"
        />
        <motion.div
          variants={{
            hidden: { scaleX: 0 },
            visible: {
              scaleX: 1,
              transition: { duration: 0.32, delay: delay + 0.05, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className="absolute inset-x-0 bottom-0 h-[1.5px] origin-right bg-gradient-to-r from-[#FACC15] via-white/80 to-[#FACC15]"
        />
        <motion.div
          variants={{
            hidden: { scaleY: 0 },
            visible: {
              scaleY: 1,
              transition: { duration: 0.3, delay: delay + 0.04, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className="absolute inset-y-0 left-0 w-[1.5px] origin-top bg-[#FACC15]/80"
        />
        <motion.div
          variants={{
            hidden: { scaleY: 0 },
            visible: {
              scaleY: 1,
              transition: { duration: 0.3, delay: delay + 0.08, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className="absolute inset-y-0 right-0 w-[1.5px] origin-bottom bg-[#FACC15]/80"
        />

        {/* Blueprint Sweep Highlight */}
        <motion.div
          variants={{
            hidden: { x: '-100%', opacity: 0.55 },
            visible: {
              x: '105%',
              opacity: 0,
              transition: { duration: 0.55, delay: delay + 0.06, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#FACC15]/14 to-transparent"
        />

        {/* 4 Corner Crosshairs (+) */}
        {[
          'top-1 left-1',
          'top-1 right-1',
          'bottom-1 left-1',
          'bottom-1 right-1',
        ].map((pos) => (
          <motion.span
            key={pos}
            variants={{
              hidden: { scale: 0.4, opacity: 0 },
              visible: {
                scale: 1,
                opacity: 1,
                transition: { duration: 0.2, delay },
              },
            }}
            className={`absolute ${pos} font-mono text-[11px] font-bold leading-none text-[#FACC15]`}
          >
            +
          </motion.span>
        ))}
      </motion.div>

      <motion.div
        variants={{
          hidden: { opacity: 0.08, y: 10 },
          visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.45, delay: delay + 0.14, ease: [0.22, 1, 0.36, 1] },
          },
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

interface BlueprintCardRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * 3D Concentric Wireframe Tunnel Reveal for grid cards:
 * Projects 3 sharp receding yellow/white wireframe frames telescoping into the card.
 */
export function BlueprintCardReveal({
  children,
  className = '',
  delay = 0,
}: BlueprintCardRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={`relative perspective-card ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      className={`relative perspective-card ${className}`}
    >
      {[0.68, 0.82, 0.94].map((startScale, idx) => (
        <motion.div
          key={startScale}
          aria-hidden="true"
          variants={{
            hidden: {
              scale: startScale,
              opacity: 0.78 - idx * 0.15,
            },
            visible: {
              scale: 1.03,
              opacity: 0,
              transition: {
                duration: 0.5,
                delay: delay + idx * 0.055,
                ease: [0.22, 1, 0.36, 1],
              },
            },
          }}
          className={`pointer-events-none absolute inset-0 z-20 border ${
            idx === 1 ? 'border-[#FACC15]/75' : 'border-white/45'
          }`}
        />
      ))}

      <motion.div
        variants={{
          hidden: { opacity: 0, scale: 0.92, y: 12 },
          visible: {
            opacity: 1,
            scale: 1,
            y: 0,
            transition: {
              duration: 0.48,
              delay: delay + 0.14,
              ease: [0.22, 1, 0.36, 1],
            },
          },
        }}
        className="h-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
