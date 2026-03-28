"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll } from "framer-motion";
import Navbar from "@/components/Navbar";
import TransformerScrollCanvas from "@/components/TransformerScrollCanvas";
import TransformerExperience from "@/components/TransformerExperience";
import InquiryForm from "@/components/InquiryForm";
import { sequenceConfig } from "@/data/transformerData";
import { useAnalytics } from "@/hooks/useAnalytics";

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [stepIndex, setStepIndex] = useState(1);

  // Hook up analytics tracking tied to our scroll
  useAnalytics(scrollYProgress);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  return (
    <main className="min-h-screen bg-base-dark text-white font-ui selection:bg-accent-metal selection:text-white">
      <Navbar />

      {/* Hero Scroll Sequence Container */}
      <section 
        ref={containerRef} 
        className="relative w-full" 
        style={{ height: prefersReducedMotion ? "100vh" : sequenceConfig.scrollLength }}
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {prefersReducedMotion ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
              <img 
                src={`${sequenceConfig.folder}${stepIndex}.jpg`} 
                alt="Transformer Sequence Frame"
                className="w-full h-full object-contain absolute z-0 opacity-50 transition-opacity duration-300"
              />
              <div className="relative z-10 flex flex-col items-center justify-center h-full max-w-2xl mx-auto text-center">
                <h1 className="font-headings text-4xl md:text-5xl lg:text-6xl font-black tracking-widest uppercase mb-8 text-white drop-shadow-xl">
                  TRANSFORMATION COMPLETE
                </h1>
                <p className="font-ui text-white/70 mb-8 max-w-lg mx-auto text-lg leading-relaxed">
                  Interactive sequence disabled due to reduced motion preferences.
                </p>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setStepIndex(Math.max(1, stepIndex - 20))}
                    className="border border-white/20 hover:bg-white/10 px-6 py-2 font-headings tracking-widest text-sm uppercase transition-colors"
                  >
                    Reverse
                  </button>
                  <button 
                    onClick={() => setStepIndex(Math.min(sequenceConfig.totalFrames, stepIndex + 20))}
                    className="bg-accent-metal text-white hover:bg-white hover:text-base-dark px-6 py-2 font-headings tracking-widest text-sm uppercase transition-colors"
                  >
                    Step Through
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <TransformerScrollCanvas 
                scrollYProgress={scrollYProgress} 
                totalFrames={sequenceConfig.totalFrames}
                imageFolderPath={sequenceConfig.folder}
              />
              <TransformerExperience scrollYProgress={scrollYProgress} />
            </>
          )}
        </div>
      </section>

      {/* Post-Sequence Sections */}
      <section className="relative z-20 bg-neutral-carbon py-24 px-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16">
            <h2 className="font-headings text-3xl md:text-5xl font-bold tracking-widest uppercase mb-4 text-white">
              System Specifications
            </h2>
            <div className="w-24 h-1 bg-accent-metal" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <SpecCard title="CHASSIS" desc="Titanium-Carbon Alloy with kinetic dispersal plating." />
            <SpecCard title="CORE" desc="Twin micro-fusion reactors generating 2.4 Terawatts." />
            <SpecCard title="ACTUATORS" desc="Electro-magnetic linear drives, zero-latency response." />
            <SpecCard title="OPTICS" desc="Multi-spectral LiDAR with predictive tracking algorithms." />
          </div>
        </div>
      </section>

      <section className="relative z-20 bg-base-dark py-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-headings text-2xl md:text-4xl font-bold tracking-widest text-white mb-8 uppercase">
            Built for Domination
          </h2>
          <p className="text-white/60 font-ui text-lg md:text-xl leading-relaxed mb-12">
            The MK-II platform redefines autonomous mechanical capabilities. Designed in the crucible of absolute necessity, 
            every servo, every armor plate, and every line of code serves a singular purpose: unwavering performance in the 
            harshest environments imaginable. This is not just evolution; it is a structural override of everything that came before.
          </p>
        </div>
      </section>

      {/* User Inquiry Form */}
      <section id="inquire" className="relative z-20 bg-neutral-carbon py-24 px-6 border-t border-white/10">
        <InquiryForm />
      </section>

      <footer className="relative z-20 border-t border-white/10 bg-[#050505] py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-white/5 border border-white/10 rounded-sm flex items-center justify-center font-headings font-bold text-white/50 tracking-wider text-xs">
              TF
            </div>
            <span className="font-ui text-white/50 text-sm tracking-widest uppercase">&copy; 2026 CYBERNETICS DIV.</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="font-ui text-white/50 hover:text-accent-metal transition-colors text-sm tracking-widest uppercase">Protocol</a>
            <a href="#" className="font-ui text-white/50 hover:text-accent-metal transition-colors text-sm tracking-widest uppercase">Telemetry</a>
            <a href="/admin/login" className="font-ui text-white/50 hover:text-accent-metal transition-colors text-sm tracking-widest uppercase">Admin</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

function SpecCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="border border-white/10 bg-white/5 p-8 hover:bg-white/10 hover:border-accent-metal/50 transition-all duration-300 group">
      <h3 className="font-headings text-xl font-bold tracking-widest text-white mb-4 uppercase group-hover:text-accent-metal transition-colors">
        {title}
      </h3>
      <p className="font-ui text-white/60 leading-relaxed group-hover:text-white/80 transition-colors">
        {desc}
      </p>
    </div>
  );
}
