'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, MessageCircle, Minus, Plus } from 'lucide-react';
import { FAQS, SITE } from '@/lib/site';

export default function Faq() {
  const [active, setActive] = useState(0);
  const [mobileOpen, setMobileOpen] = useState<number | null>(0);

  const current = FAQS[active];
  const total = FAQS.length;

  const goPrev = () => setActive(prev => (prev - 1 + total) % total);
  const goNext = () => setActive(prev => (prev + 1) % total);

  return (
    <div>
      {/* Balanced Section Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-navy/10 pb-8 md:flex-row md:items-end">
        <div>
          <p className="kicker">Good to Know</p>
          <h2 className="h-display mt-3 text-3xl text-navy md:text-4xl">
            Questions, answered
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-navy/65 md:text-right">
          Everything you need to know about timings, JBR boarding, dining, weather policy and reservations.
        </p>
      </div>

      {/* Desktop: Balanced Split Master-Detail Reader */}
      <div className="mt-10 hidden lg:grid lg:grid-cols-12 lg:items-stretch lg:gap-8">
        {/* Left: Numbered Question Selector */}
        <div
          role="tablist"
          aria-label="Frequently asked questions"
          aria-orientation="vertical"
          className="lg:col-span-5 flex flex-col divide-y divide-navy/10 border border-navy/10 bg-white"
        >
          {FAQS.map((f, i) => {
            const isSelected = active === i;
            return (
              <button
                key={f.q}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActive(i)}
                className={`group flex flex-1 items-center gap-4 border-l-[3px] px-5 py-3.5 text-left transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ocean ${
                  isSelected
                    ? 'border-l-ocean bg-ocean/[0.06] text-navy'
                    : 'border-l-transparent bg-white text-navy/75 hover:bg-mist/70 hover:text-navy'
                }`}
              >
                <span
                  className={`shrink-0 text-xs font-semibold tabular-nums transition-colors ${
                    isSelected ? 'text-ocean' : 'text-navy/40 group-hover:text-ocean'
                  }`}
                >
                  0{i + 1}
                </span>
                <span className={`text-sm leading-snug ${isSelected ? 'font-semibold' : 'font-medium'}`}>
                  {f.q}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Active Answer Card + Concierge Strip */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div
            role="tabpanel"
            aria-live="polite"
            className="flex flex-1 flex-col justify-between border border-navy/10 bg-white p-8 xl:p-10"
          >
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-navy/10 pb-5">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-ocean uppercase tabular-nums">
                  Question 0{active + 1} / 0{total}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous question"
                    className="inline-flex h-9 w-9 items-center justify-center border border-navy/15 text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next question"
                    className="inline-flex h-9 w-9 items-center justify-center border border-navy/15 text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h3 className="h-display mt-7 text-2xl leading-snug text-navy xl:text-[1.75rem]">
                {current.q}
              </h3>
              <p className="mt-5 text-base leading-relaxed text-navy/75">
                {current.a}
              </p>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-navy/10 pt-5 text-xs text-navy/50">
              <span>Solari Sea Safari · JBR Beachfront, Dubai</span>
              <span className="tabular-nums">Daily check-in from 10:00 GST</span>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 bg-navy p-7 text-white sm:flex-row sm:items-center xl:p-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-white/60 uppercase">
                Guest Concierge
              </p>
              <p className="mt-1.5 text-lg font-semibold text-white">
                Need help before booking?
              </p>
              <p className="mt-1 text-sm text-white/70">
                Message our JBR team directly for group requests or timings.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <a
                href={`https://wa.me/${SITE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ocean gap-2 px-5 py-3"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <Link href="/contact" className="btn-outline-light px-5 py-3">
                Contact &amp; Support
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet: Clean Card Accordion + Concierge Strip */}
      <div className="mt-8 space-y-3 lg:hidden">
        {FAQS.map((f, i) => {
          const isOpen = mobileOpen === i;
          return (
            <div key={f.q} className="border border-navy/10 bg-white">
              <button
                type="button"
                onClick={() => setMobileOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:text-ocean focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean"
              >
                <span className="flex items-baseline gap-3">
                  <span className="shrink-0 text-xs font-semibold text-ocean tabular-nums">
                    0{i + 1}
                  </span>
                  <span className="text-base font-medium text-navy">{f.q}</span>
                </span>
                <span className="shrink-0 text-ocean" aria-hidden="true">
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
              {isOpen && (
                <p className="border-t border-navy/10 px-5 py-4 text-sm leading-relaxed text-navy/70">
                  {f.a}
                </p>
              )}
            </div>
          );
        })}

        <div className="mt-6 bg-navy p-6 text-white">
          <p className="text-base font-semibold text-white">Need help before booking?</p>
          <p className="mt-1 text-sm text-white/70">
            Message our JBR team on WhatsApp or visit Contact &amp; Support.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${SITE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ocean gap-2 px-5 py-3"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
            <Link href="/contact" className="btn-outline-light px-5 py-3">
              Contact &amp; Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
