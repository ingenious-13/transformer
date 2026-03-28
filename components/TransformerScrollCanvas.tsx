"use client";

import { useEffect, useRef, useState } from "react";
import { MotionValue, useTransform } from "framer-motion";

interface TransformerScrollCanvasProps {
  scrollYProgress: MotionValue<number>;
  totalFrames: number;
  imageFolderPath: string;
}

export default function TransformerScrollCanvas({
  scrollYProgress,
  totalFrames,
  imageFolderPath,
}: TransformerScrollCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const [imagesLoaded, setImagesLoaded] = useState(0);

  // Map scroll progress (0-1) to frame index (0 - totalFrames-1)
  const frameIndex = useTransform(scrollYProgress, [0, 1], [0, totalFrames - 1]);

  // Preload images
  useEffect(() => {
    const loadImages = async () => {
      const loadedImages: HTMLImageElement[] = [];
      let loadedCount = 0;

      for (let i = 1; i <= totalFrames; i++) {
        const img = new Image();
        img.src = `${imageFolderPath}${i}.jpg`;
        img.onload = () => {
          loadedCount++;
          setImagesLoaded(loadedCount);
        };
        loadedImages.push(img);
      }
      imagesRef.current = loadedImages;
    };

    loadImages();
  }, [totalFrames, imageFolderPath]);

  // Draw frame on canvas
  const drawFrame = (index: number) => {
    if (!canvasRef.current || imagesRef.current.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = imagesRef.current[Math.floor(index)];
    if (!img || !img.complete) return;

    // Handle high DPI displays
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    // Only resize canvas internal buffer if it violates DPR constraints
    if (Math.abs(canvas.width - rect.width * dpr) > 1 || Math.abs(canvas.height - rect.height * dpr) > 1) {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    }

    // Clear canvas
    ctx.clearRect(0, 0, rect.width, rect.height);

    // Calculate dimensions to maintain aspect ratio and "contain"
    const canvasRatio = rect.width / rect.height;
    const imgRatio = img.width / img.height;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
      drawHeight = rect.height;
      drawWidth = img.width * (rect.height / img.height);
      offsetX = (rect.width - drawWidth) / 2;
      offsetY = 0;
    } else {
      drawWidth = rect.width;
      drawHeight = img.height * (rect.width / img.width);
      offsetX = 0;
      offsetY = (rect.height - drawHeight) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  };

  // Subscribe to raw motion value changes
  useEffect(() => {
    const unsubscribe = frameIndex.on("change", drawFrame);
    return () => unsubscribe();
  }, [frameIndex, imagesLoaded]);

  // Handle Resize and initial draw
  useEffect(() => {
    const handleResize = () => {
      if (imagesRef.current.length > 0) {
        drawFrame(frameIndex.get());
      }
    };

    window.addEventListener("resize", handleResize);
    // Initial draw once some images are loaded
    if (imagesLoaded > 0) {
      drawFrame(frameIndex.get());
    }

    return () => window.removeEventListener("resize", handleResize);
  }, [imagesLoaded, frameIndex]);

  return (
    <div className="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden bg-base-dark z-0">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="w-full h-full block"
      />
      
      {imagesLoaded === 0 && (
        <div className="absolute inset-0 flex items-center justify-center text-white/20 font-ui tracking-widest animate-pulse">
          INITIALIZING SEQUENCES...
        </div>
      )}
    </div>
  );
}
