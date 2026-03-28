"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";

export default function Navbar() {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 50);
  });

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        isScrolled ? "bg-white/5 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent-metal rounded-sm flex items-center justify-center font-headings font-bold text-white tracking-wider">
            TF
          </div>
          <span className="font-headings font-bold tracking-widest text-lg text-white">MK-II</span>
        </div>
        <div>
          <Link
            href="#inquire"
            className="font-ui uppercase tracking-[0.2em] text-sm text-white/70 hover:text-white transition-colors duration-200"
          >
            Inquire
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}
