"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface HeroImageSliderProps {
  images: string[];
  title: string;
  intervalMs?: number;
}

export function HeroImageSlider({
  images,
  title,
  intervalMs = 4500,
}: HeroImageSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = images.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, paused, intervalMs]);

  if (count === 0) return null;

  if (count === 1) {
    return (
      <div className="mt-8 overflow-hidden rounded-3xl border border-white/12 bg-[#1a1a1a] p-1.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[0]}
          alt={title}
          className="max-h-[28rem] w-full rounded-2xl object-cover"
        />
      </div>
    );
  }

  const safeIndex = activeIndex % count;
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <div
      className="group relative mt-8 overflow-hidden rounded-3xl border border-white/12 bg-[#1a1a1a] p-1.5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-[16/9] max-h-[28rem] w-full overflow-hidden rounded-2xl bg-black">
        {images.map((src, idx) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${src}-${idx}`}
            src={src}
            alt={`${title} — slide ${idx + 1}`}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out",
              idx === safeIndex
                ? "z-10 opacity-100"
                : "pointer-events-none z-0 opacity-0"
            )}
          />
        ))}

        {/* Subtle bottom gradient for dots */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
        />

        {/* Slide counter */}
        <div className="absolute right-3 top-3 z-20 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white/85 backdrop-blur-md">
          {safeIndex + 1} / {count}
        </div>

        {/* Prev / Next arrows */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition-all hover:border-primary/50 hover:text-primary"
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition-all hover:border-primary/50 hover:text-primary"
        >
          <ChevronRight className="size-4" />
        </button>

        {/* Dot indicators */}
        <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-center gap-1.5">
          {images.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={cn(
                "h-1.5 cursor-pointer rounded-full transition-all",
                idx === safeIndex
                  ? "w-6 bg-primary"
                  : "w-1.5 bg-white/45 hover:bg-white/80"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
