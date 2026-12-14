import Image from 'next/image';
import Link from 'next/link';
import { SITE } from '@/lib/site';

export default function Hero() {
  return (
    <section className="relative flex min-h-screen items-end bg-navy">
      <Image
        src="/assets/hero-island.jpg"
        alt="Solari Sea Safari island beachfront camp and coastal waters in Dubai"
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent"
      />

      <div className="container-shell relative w-full pb-16 pt-36 text-white md:pb-24">
        <h1 className="h-display max-w-4xl text-5xl leading-[1.03] text-white sm:text-6xl md:text-7xl">
          Dubai by Sea.
          <br />
          <span className="text-white/80">Solari After Sunset.</span>
        </h1>

        <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-5 border-t border-white/20 pt-8">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-white/65 uppercase">
              {SITE.experience.name}
            </p>
            <p className="mt-1 text-2xl font-semibold text-white tabular-nums md:text-3xl">
              AED {SITE.experience.price}{' '}
              <span className="text-sm font-normal text-white/70">/ person</span>
            </p>
          </div>

          <Link href="/checkout" className="btn-ocean">
            Book Your Experience
          </Link>
        </div>
      </div>
    </section>
  );
}
