'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { JOURNEY } from '@/lib/site';

gsap.registerPlugin(ScrollTrigger);

const TIMELINE_TOTAL = 3.5;
const WIPE_STARTS = [0.25, 1.3, 2.35];
const STAGE_DWELL_T = [0.05, 1.15, 2.2, 3.25];

export default function JourneyShowcase() {
  const [activeStage, setActiveStage] = useState(0);
  const [captionBlur, setCaptionBlur] = useState(false);

  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const stageIdxRef = useRef(0);
  const stageTimerRef = useRef<number | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let lenis: Lenis | null = null;
    let lenisTicker: ((time: number) => void) | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (!showcaseRef.current || frames.length !== JOURNEY.length) return;

      // Explicit dwell + horizontal clip-path wipe cadence matching ecom showcase
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: showcaseRef.current,
          start: 'top top',
          end: '+=280%',
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          onUpdate: self => {
            const t = self.progress * TIMELINE_TOTAL;
            let nextIdx = 0;
            if (t >= 3.07) nextIdx = 3;
            else if (t >= 2.02) nextIdx = 2;
            else if (t >= 0.97) nextIdx = 1;

            if (nextIdx !== stageIdxRef.current) {
              stageIdxRef.current = nextIdx;
              setCaptionBlur(true);
              if (stageTimerRef.current !== null) {
                window.clearTimeout(stageTimerRef.current);
              }
              stageTimerRef.current = window.setTimeout(() => {
                stageTimerRef.current = null;
                setActiveStage(nextIdx);
                setCaptionBlur(false);
              }, 100);
            }
          },
        },
      });

      scrollTriggerRef.current = tl.scrollTrigger ?? null;

      frames.forEach((frame, i) => {
        if (i === 0) return;
        tl.fromTo(
          frame,
          { clipPath: 'inset(0 0 0 100%)' },
          { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
          WIPE_STARTS[i - 1]
        );
      });

      tl.set({}, {}, TIMELINE_TOTAL);
    }, showcaseRef);

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      scrollTriggerRef.current = null;
      gsapCtx.revert();
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  const selectStage = (idx: number) => {
    const st = scrollTriggerRef.current;
    if (st) {
      const targetY =
        st.start + (st.end - st.start) * (STAGE_DWELL_T[idx] / TIMELINE_TOTAL);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { duration: 0.9 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
      return;
    }

    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 110);

    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const activeStep = JOURNEY[activeStage];

  return (
    <section id="journey" className="bg-white">
      <div className="container-shell pt-24 pb-10 md:pt-32 md:pb-12">
        <div className="max-w-2xl">
          <p className="kicker">The Journey</p>
          <h2 className="h-display mt-3 text-3xl text-navy md:text-4xl">
            From the first sea breeze to the last light
          </h2>
        </div>
      </div>

      <div ref={showcaseRef} className="relative w-full min-h-[100dvh]">
        <div className="relative h-[100dvh] w-full overflow-hidden bg-navy">
          <div className="relative h-full w-full">
            {JOURNEY.map((step, i) => (
              <figure
                key={step.n}
                ref={el => {
                  frameRefs.current[i] = el;
                }}
                className="absolute inset-0 h-full w-full will-change-[clip-path]"
                style={{
                  clipPath:
                    i === 0 ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)',
                }}
                data-index={i}
              >
                <Image
                  src={step.img}
                  alt={step.alt}
                  fill
                  loading="eager"
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </figure>
            ))}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-navy/85 via-navy/30 to-transparent"
          />

          <div className="container-shell absolute inset-x-0 bottom-0 z-[5] flex flex-col items-start justify-end gap-6 pb-8 pt-24 md:flex-row md:items-end md:justify-between md:pb-14">
            <div
              className={`max-w-xl text-white transition-[filter,opacity] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
                captionBlur ? 'blur-[3px] opacity-65' : 'blur-0 opacity-100'
              }`}
            >
              <p className="text-xs font-semibold tracking-[0.18em] text-white/75 tabular-nums uppercase">
                {activeStep.n}
              </p>
              <h3 className="h-display mt-2 text-3xl text-white sm:text-4xl md:text-5xl">
                {activeStep.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-white/85 md:text-lg">
                {activeStep.text}
              </p>
            </div>

            <div
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 bg-navy/65 px-3.5 py-2.5 backdrop-blur-md"
              role="tablist"
              aria-label="Journey stages"
            >
              {JOURNEY.map((step, i) => {
                const isActive = activeStage === i;
                return (
                  <button
                    key={step.n}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${step.n} ${step.title}`}
                    onClick={() => selectStage(i)}
                    className={`h-1.5 rounded-full border-0 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      isActive
                        ? 'w-11 bg-white'
                        : 'w-6 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
