import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Faq from '@/components/Faq';
import JourneyShowcase from '@/components/JourneyShowcase';
import { ADDITIONAL_PLANS, EXCLUSIONS, FAQS, INCLUSIONS, SITE } from '@/lib/site';

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TouristAttraction',
        name: SITE.name,
        description:
          'Full Day Experience at JBR, Dubai combining a coastal sea safari boat journey with beach bed access, sunset camp, buffet dinner and live evening entertainment.',
        url: SITE.url,
        telephone: SITE.phone,
        email: SITE.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'JBR Beachfront, beside Sheraton Jumeirah Beach Resort',
          addressLocality: 'Dubai',
          addressCountry: 'AE',
        },
        offers: {
          '@type': 'Offer',
          name: SITE.experience.name,
          price: SITE.experience.price,
          priceCurrency: SITE.experience.currency,
          availability: 'https://schema.org/InStock',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map(item => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main>
        {/* B. FULL-SCREEN HERO — bottom-left typography */}
        <section className="relative flex min-h-screen items-end bg-navy">
          <Image
            src="/assets/dubai-coast.webp"
            alt="Solari Sea Safari coastal boat journey along Dubai JBR and the Arabian Gulf"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent"
          />
          <div className="container-shell relative pb-16 pt-36 text-white md:pb-24">
            <p className="text-xs font-medium tracking-[0.18em] text-white/75 uppercase">
              JBR · Dubai · Arabian Gulf
            </p>
            <h1 className="h-display mt-4 max-w-3xl text-4xl text-white sm:text-5xl md:text-6xl">
              Your Exclusive Escape on the Sea
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
              A memorable escape along Dubai&apos;s coastline, combining the beauty of the Arabian Gulf with an exceptional beachfront experience.
            </p>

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

        {/* C. EXPERIENCE INTRODUCTION (LEFT) + IMAGE (CENTER) + WHAT'S INCLUDED (RIGHT) */}
        <section id="experience" className="section-pad bg-white">
          <div className="w-full px-6 md:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.28fr_0.98fr] lg:items-stretch lg:gap-10">
              {/* Left (2): The Full Day Experience */}
              <div>
                <p className="kicker">The Full Day Experience</p>
                <h2 className="h-display mt-3 text-3xl text-navy xl:text-[2.15rem] xl:leading-[1.14]">
                  One day. Sea, shore and an evening you&apos;ll keep.
                </h2>
                <p className="mt-5 text-base leading-relaxed text-navy/70">
                  Arrive at JBR to your beach bed and umbrella. Cruise the coastline as the skyline opens up, return to the camp as daylight softens, gather for a buffet dinner — and stay as drummers, dancers and fire performers close the evening under the lights.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-navy/55">
                  {SITE.scheduleNote}
                </p>
                <div className="mt-8">
                  <Link href="/checkout" className="btn-outline-dark">
                    Reserve — AED {SITE.experience.price}
                  </Link>
                </div>
              </div>

              {/* Center: Beachfront Image */}
              <div className="relative aspect-[4/3] bg-mist lg:aspect-auto lg:h-full lg:min-h-[500px]">
                <Image
                  src="/assets/intro-beach-escape.webp"
                  alt="Luxury sunbeds and cream beach umbrellas on JBR beachfront facing the Arabian Gulf"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width:1024px) 100vw, 42vw"
                />
              </div>

              {/* Right (1): What's Included */}
              <div>
                <p className="kicker">What&apos;s Included</p>
                <h3 className="h-display mt-3 text-3xl text-navy xl:text-[2.15rem] xl:leading-[1.14]">
                  Everything in one price
                </h3>
                <p className="mt-4 text-base leading-relaxed text-navy/70">
                  <span className="font-semibold text-navy tabular-nums">AED {SITE.experience.price}</span> per person, confirmed online upon verified payment.
                </p>

                <ul className="mt-6 divide-y divide-navy/10 border-y border-navy/10">
                  {INCLUSIONS.map((item, idx) => (
                    <li key={item} className="flex items-baseline gap-4 py-3.5 text-[15px] leading-snug text-navy">
                      <span className="text-xs font-semibold text-ocean tabular-nums">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 space-y-1.5 text-sm leading-relaxed text-navy/60">
                  {EXCLUSIONS.map(note => (
                    <p key={note}>Not included: {note}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* D. PAGE-3: TWO ADDITIONAL SOLARI EXPERIENCES (AED 450 & AED 350) */}
        <section id="experiences" className="section-pad bg-mist">
          <div className="w-full px-6 md:px-8 lg:px-10">
            <div className="mx-auto max-w-2xl text-center">
              <p className="kicker">More Ways to Enjoy Solari</p>
              <h2 className="h-display mt-3 text-3xl text-navy md:text-4xl">
                Two more ways to experience the coast
              </h2>
              <p className="mt-4 text-base leading-relaxed text-navy/70">
                Alongside our AED {SITE.experience.price} Full Day Experience, choose the package that suits your evening at JBR.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-14 lg:gap-10">
              {ADDITIONAL_PLANS.map(plan => (
                <div
                  key={plan.id}
                  className="flex flex-col justify-between border border-navy/10 bg-white p-8 md:p-10 lg:p-12"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-navy/10 pb-6">
                      <div>
                        <p className="kicker">{plan.eyebrow}</p>
                        <h3 className="h-display mt-2 text-2xl text-navy md:text-3xl">
                          {plan.name}
                        </h3>
                      </div>
                      <p className="text-3xl font-semibold text-navy tabular-nums">
                        {plan.currency} {plan.price}{' '}
                        <span className="text-sm font-normal text-navy/60">/ person</span>
                      </p>
                    </div>

                    <p className="mt-6 text-base leading-relaxed text-navy/70">
                      {plan.summary}
                    </p>

                    <ul className="mt-7 divide-y divide-navy/10 border-y border-navy/10">
                      {plan.inclusions.map((item, idx) => (
                        <li
                          key={item}
                          className="flex items-baseline gap-4 py-3.5 text-[15px] text-navy"
                        >
                          <span className="text-xs font-semibold text-ocean tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                      {plan.excludedNote && (
                        <li className="flex items-baseline gap-4 py-3.5 text-[15px] text-navy/55">
                          <span className="text-xs font-semibold text-navy/40">—</span>
                          <span>{plan.excludedNote}</span>
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="mt-8 flex flex-col gap-5 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-xs text-xs leading-relaxed text-navy/55">
                      Alcohol is not included. Alcoholic drinks are ordered and paid for separately on-site.
                    </p>
                    <Link href={`/checkout?plan=${plan.id}`} className="btn-outline-dark shrink-0">
                      Choose this experience
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* E. THE JOURNEY — pinned 4-stage horizontal wipe showcase */}
        <JourneyShowcase />

        {/* F. LOCATION */}
        <section className="section-pad bg-navy text-white">
          <div className="container-shell grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-white/55 uppercase">
                Location
              </p>
              <h2 className="h-display mt-3 text-3xl text-white md:text-4xl">
                Right here, on JBR
              </h2>
              <p className="mt-5 text-base leading-relaxed text-white/75">
                {SITE.addressNote} {SITE.meetingPointNote}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ocean"
                >
                  Get Directions
                </a>
                <a href={`tel:${SITE.phone}`} className="btn-outline-light tabular-nums">
                  {SITE.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="overflow-hidden border border-white/15 bg-navy">
              <iframe
                title="Solari Sea Safari location — JBR Dubai"
                src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed`}
                className="h-[340px] w-full border-0"
                loading="lazy"
              />
            </div>
          </div>
        </section>

        {/* G. PHOTOGRAPHY — few, large curated images */}
        <section className="section-pad bg-white">
          <div className="container-shell">
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  src: '/assets/solari-evening.webp',
                  alt: 'Solari beach camp glowing softly after dark at JBR Dubai',
                },
                {
                  src: '/assets/solari-drummer.webp',
                  alt: 'Live drummer performing at the Solari Sea Safari evening beach camp',
                },
                {
                  src: '/assets/solari-fire-show.webp',
                  alt: 'Fire performer during the evening entertainment show at Solari Sea Safari',
                },
              ].map(photo => (
                <div key={photo.src} className="relative aspect-[3/4] bg-mist">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width:768px) 100vw, 33vw"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* H. FREQUENTLY ASKED QUESTIONS */}
        <section id="faq" className="section-pad bg-mist">
          <div className="container-shell">
            <Faq />
          </div>
        </section>

        {/* I. FINAL BOOKING SECTION */}
        <section className="relative flex min-h-[68vh] items-center justify-center bg-navy text-center text-white">
          <Image
            src="/assets/solari-evening.webp"
            alt="Solari Sea Safari evening camp at JBR Dubai"
            fill
            className="object-cover"
            sizes="100vw"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-navy/65" />
          <div className="container-shell relative py-20">
            <h2 className="h-display mx-auto max-w-2xl text-4xl text-white md:text-6xl">
              Your Sea Escape Awaits.
            </h2>
            <p className="mt-4 text-base text-white/85 tabular-nums md:text-lg">
              {SITE.experience.name} · AED {SITE.experience.price} per person · Instant confirmation
            </p>
            <div className="mt-9">
              <Link href="/checkout" className="btn-ocean">
                Book Now
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}