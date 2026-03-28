"use client";

import { motion, MotionValue, useTransform } from "framer-motion";
import { phase1HUD, phase2HUD, phase3HUD } from "../data/transformerData";

interface TransformerExperienceProps {
  scrollYProgress: MotionValue<number>;
}

export default function TransformerExperience({
  scrollYProgress,
}: TransformerExperienceProps) {
  // Phase 1 (0-0.30): fade in and out bounds
  const phase1Opacity = useTransform(scrollYProgress, [0, 0.1, 0.25, 0.35], [0, 1, 1, 0], { clamp: true });
  
  // Phase 2 (0.30-0.75): Cycle through diagnostic lines, tied to scroll
  const phase2Opacity = useTransform(scrollYProgress, [0.3, 0.4, 0.65, 0.75], [0, 1, 1, 0], { clamp: true });
  const phase2Y = useTransform(scrollYProgress, [0.3, 0.75], [50, -50], { clamp: true });

  // Phase 3 (0.75-1.0): Declarative statement + CTA
  const phase3Opacity = useTransform(scrollYProgress, [0.75, 0.85, 1], [0, 1, 1], { clamp: true });
  const phase3Y = useTransform(scrollYProgress, [0.75, 1], [20, 0], { clamp: true });

  // Map progress to specific Phase 2 indices for cyclical HUD readout
  const phase2Index = useTransform(scrollYProgress, [0.3, 0.75], [0, phase2HUD.length - 1], { clamp: true });

  return (
    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
      <div className="sr-only" aria-live="polite">
        Interactive scroll sequence showing a mechanical truck transforming into a humanoid robot.
      </div>

      {/* PHASE 1: Top-left and Bottom-right edges */}
      <motion.div
        style={{ opacity: phase1Opacity }}
        className="absolute inset-0 flex flex-col justify-between p-8 md:p-12 lg:p-16"
      >
        <div className="text-left max-w-sm">
          <h2 className="font-headings text-accent-metal font-bold tracking-widest text-lg mb-2">
            {phase1HUD[0]}
          </h2>
          <div className="w-12 h-px bg-white/30 mb-2" />
        </div>
        
        <div className="text-right self-end max-w-sm">
          <p className="font-ui text-white/50 tracking-widest text-sm mb-1 uppercase">
            {phase1HUD[1]}
          </p>
          <p className="font-ui text-white/80 tracking-widest text-sm uppercase">
            {phase1HUD[2]}
          </p>
        </div>
      </motion.div>

      {/* PHASE 2: Cycle through HUD diagnostic lines */}
      <motion.div
        style={{ opacity: phase2Opacity, y: phase2Y }}
        className="absolute inset-y-0 left-8 md:left-16 flex flex-col justify-center"
      >
        <div className="border-l border-accent-metal/50 pl-4 py-2">
          {phase2HUD.map((line, idx) => {
            return <Phase2HUDLine key={idx} line={line} index={idx} progress={phase2Index} />;
          })}
        </div>
      </motion.div>

      {/* PHASE 3: Center-bottom Declarative Statement */}
      <motion.div
        style={{ opacity: phase3Opacity, y: phase3Y }}
        className="absolute bottom-16 md:bottom-24 inset-x-0 flex flex-col items-center justify-center text-center px-4"
      >
        <h1 className="font-headings text-3xl md:text-5xl lg:text-6xl font-black text-white tracking-widest uppercase mb-4 shadow-black/50 drop-shadow-xl">
          {phase3HUD[0]}
        </h1>
        <p className="font-ui text-white/60 tracking-widest uppercase mb-8 text-sm md:text-base">
          {phase3HUD[1]}
        </p>
        <div className="pointer-events-auto">
          <button className="bg-accent-metal hover:bg-white text-white hover:text-base-dark transition-all duration-300 font-headings font-bold py-3 px-8 tracking-[0.2em] text-sm uppercase">
            {phase3HUD[2]}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function Phase2HUDLine({ line, index, progress }: { line: string; index: number; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, (latest) => {
    const diff = Math.abs(latest - index);
    if (diff < 0.5) return 1;
    if (diff < 1.5) return 0.4;
    return 0.1;
  });

  return (
    <motion.p
      style={{ opacity }}
      className="font-ui text-white tracking-widest text-sm md:text-base uppercase my-2 drop-shadow-md"
    >
      {line}
    </motion.p>
  );
}
