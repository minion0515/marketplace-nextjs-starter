"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Slide = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  ctaLabel: string | null;
  ctaHref: string | null;
};

export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  if (slides.length === 0) return null;
  const slide = slides[index] ?? slides[0];

  return (
    <section
      className="relative min-h-dvh w-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured collections"
    >
      {slides.map((item, slideIndex) => (
        <div
          key={item.id}
          className={cn(
            "absolute inset-0 transition-opacity duration-700",
            slideIndex === index ? "opacity-100" : "opacity-0",
          )}
        >
          <Image
            src={item.imageUrl}
            alt={item.title}
            fill
            sizes="100vw"
            className="object-cover"
            preload={slideIndex === 0}
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.16_0.05_265_/_0.72)] via-[oklch(0.18_0.06_265_/_0.38)] to-[oklch(0.22_0.08_25_/_0.18)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.14_0.04_268_/_0.7)] via-transparent to-[oklch(0.16_0.04_265_/_0.28)]" />
      <div className="relative z-10 flex min-h-dvh items-end px-4 pb-20 pt-32 sm:items-center sm:px-10 lg:px-16">
        <div className="max-w-2xl space-y-5">
          <p className="text-sm uppercase tracking-[0.28em] text-primary">Marketlane</p>
          <h1 className="font-heading text-4xl leading-tight text-white sm:text-6xl">
            {slide.title}
          </h1>
          {slide.subtitle ? (
            <p className="max-w-xl text-base text-white/85 sm:text-lg">{slide.subtitle}</p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Link
              href={slide.ctaHref || "/shop/products"}
              className={cn(buttonVariants(), "h-10 px-5")}
            >
              {slide.ctaLabel || "Shop now"}
            </Link>
            <Link
              href="/shop/products"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 border-white/40 bg-white/10 px-5 text-white",
              )}
            >
              View all products
            </Link>
          </div>
        </div>
      </div>
      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3">
        <button
          type="button"
          className="rounded-full border border-white/30 px-3 py-1 text-sm text-white"
          onClick={() => setIndex((current) => (current - 1 + slides.length) % slides.length)}
        >
          Prev
        </button>
        <div className="flex gap-2">
          {slides.map((item, slideIndex) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show slide ${slideIndex + 1}`}
              className={cn(
                "h-2.5 w-2.5 rounded-full",
                slideIndex === index ? "bg-primary" : "bg-white/40",
              )}
              onClick={() => setIndex(slideIndex)}
            />
          ))}
        </div>
        <button
          type="button"
          className="rounded-full border border-white/30 px-3 py-1 text-sm text-white"
          onClick={() => setIndex((current) => (current + 1) % slides.length)}
        >
          Next
        </button>
      </div>
    </section>
  );
}
