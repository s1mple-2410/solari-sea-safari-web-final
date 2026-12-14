'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PhoneInput from '@/components/PhoneInput';
import BookingDateTimePicker, {
  SlotOption,
  TIME_PREFERENCES,
  TimePreference,
} from '@/components/BookingDateTimePicker';
import { EXCLUSIONS, EXPERIENCE_PLANS, getExperiencePlan, SITE } from '@/lib/site';
import { validateEmail, validatePhone } from '@/lib/validation';
import type { PublicPaymentGatewayConfig } from '@/lib/payment-gateway';

interface PendingBooking {
  ref: string;
  packageName: string;
  date: string;
  time: string;
  adults: number;
  children: number;
  total: number;
  currency: string;
  name: string;
  email: string;
}

type StepNumber = 1 | 2 | 3 | 4 | 5;
type PaymentOptionId = 'card' | 'centre' | 'whatsapp';
type ConfirmationMethod = PaymentOptionId | 'direct';

const envPublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise =
  envPublishableKey && envPublishableKey !== 'pk_test_...' && envPublishableKey.startsWith('pk_')
    ? loadStripe(envPublishableKey)
    : null;

function StripePaymentForm({
  booking,
  onVerified,
  onError,
}: {
  booking: PendingBooking;
  onVerified: () => void;
  onError: (msg: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [statusText, setStatusText] = useState<'idle' | 'processing' | 'verifying'>('idle');

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    onError('');
    setStatusText('processing');

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    if (error) {
      onError(error.message || 'Payment could not be processed.');
      setStatusText('idle');
      return;
    }

    if (!paymentIntent || paymentIntent.status !== 'succeeded') {
      onError('Payment did not complete. Please verify your card details and try again.');
      setStatusText('idle');
      return;
    }

    setStatusText('verifying');
    try {
      const verifyRes = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ref: booking.ref, paymentIntentId: paymentIntent.id }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok || !verifyData.confirmed) {
        onError(verifyData.error || 'Server payment verification failed.');
        setStatusText('idle');
        return;
      }
      onVerified();
    } catch {
      onError('Unable to verify payment with the server. Please contact support with your booking reference.');
      setStatusText('idle');
    }
  }

  return (
    <form onSubmit={handlePay} className="space-y-6">
      <div className="border border-navy/15 bg-white p-6">
        <PaymentElement />
      </div>
      <div className="flex items-center justify-between border-t border-navy/10 pt-4 text-sm">
        <span className="text-navy/65">Amount due</span>
        <span className="text-lg font-semibold text-navy tabular-nums">
          {booking.currency} {booking.total}
        </span>
      </div>
      <button
        type="submit"
        disabled={!stripe || statusText !== 'idle'}
        className="btn-ocean w-full disabled:opacity-60"
      >
        {statusText === 'processing'
          ? 'Authorizing Payment...'
          : statusText === 'verifying'
            ? 'Verifying Payment Server-Side...'
            : `Pay ${booking.currency} ${booking.total}`}
      </button>
    </form>
  );
}

function CheckoutContent({
  initialPaymentConfig,
}: {
  initialPaymentConfig: PublicPaymentGatewayConfig;
}) {
  const searchParams = useSearchParams();
  const initialPlanParam = searchParams.get('plan');

  const [paymentConfig, setPaymentConfig] =
    useState<PublicPaymentGatewayConfig>(initialPaymentConfig);
  const [selectedPaymentOption, setSelectedPaymentOption] = useState<PaymentOptionId>(() => {
    if (initialPaymentConfig.enableOnlineCard) return 'card';
    if (initialPaymentConfig.enablePayAtCentre) return 'centre';
    return 'whatsapp';
  });
  const [confirmationMethod, setConfirmationMethod] = useState<ConfirmationMethod>('direct');

  const [planId, setPlanId] = useState<string>(() => getExperiencePlan(initialPlanParam).id);
  const [currentStep, setCurrentStep] = useState<StepNumber>(1);
  const [maxStep, setMaxStep] = useState<StepNumber>(1);

  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [timeChoice, setTimeChoice] = useState<TimePreference['id']>('flexible');
  const [slotId, setSlotId] = useState('');

  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [phone, setPhone] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [country, setCountry] = useState('');
  const [requests, setRequests] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [pendingBooking, setPendingBooking] = useState<PendingBooking | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentGatewayUnavailable, setPaymentGatewayUnavailable] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const refreshPaymentConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/checkout/payment-config', { cache: 'no-store' });
      if (!res.ok) return;
      const next = (await res.json()) as PublicPaymentGatewayConfig;
      setPaymentConfig(next);
    } catch {
      // Keep existing state on transient error
    }
  }, []);

  useEffect(() => {
    const onFocus = () => {
      void refreshPaymentConfig();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refreshPaymentConfig]);

  useEffect(() => {
    if (initialPlanParam && EXPERIENCE_PLANS.some(p => p.id === initialPlanParam)) {
      setPlanId(initialPlanParam);
    }
  }, [initialPlanParam]);

  useEffect(() => {
    fetch('/api/slots')
      .then(res => res.json())
      .then(data => {
        const list: SlotOption[] = data.slots ?? [];
        setSlots(list);
        const firstAvailable = list.find(s => s.remaining > 0) ?? list[0];
        if (firstAvailable) {
          setSelectedDate(firstAvailable.date);
          setSlotId(firstAvailable.id);
        }
      })
      .catch(() => setError('Unable to load live availability. Please message us on WhatsApp.'))
      .finally(() => setLoadingSlots(false));
  }, []);

  const enabledPaymentOptions = useMemo(() => {
    const options: { id: PaymentOptionId; title: string; subtitle: string }[] = [];
    if (paymentConfig.enableOnlineCard) {
      options.push({
        id: 'card',
        title: 'Online Card Checkout',
        subtitle: `Instant card or Apple Pay confirmation via ${
          paymentConfig.provider === 'stripe'
            ? 'Stripe'
            : paymentConfig.provider === 'telr'
              ? 'Telr'
              : paymentConfig.provider === 'ngenius'
                ? 'N-Genius'
                : 'PayTabs'
        }.`,
      });
    }
    if (paymentConfig.enablePayAtCentre) {
      options.push({
        id: 'centre',
        title: 'Pay at JBR Beach Centre',
        subtitle: 'Reserve your slot now and pay upon arrival at our JBR beachfront desk.',
      });
    }
    if (paymentConfig.enableWhatsappLink) {
      options.push({
        id: 'whatsapp',
        title: 'WhatsApp Payment Link',
        subtitle: 'Receive a direct payment link from our JBR reservations team on WhatsApp.',
      });
    }
    return options;
  }, [paymentConfig]);

  useEffect(() => {
    if (enabledPaymentOptions.length === 0) return;
    if (!enabledPaymentOptions.some(o => o.id === selectedPaymentOption)) {
      setSelectedPaymentOption(enabledPaymentOptions[0].id);
    }
  }, [enabledPaymentOptions, selectedPaymentOption]);

  useEffect(() => {
    if (!paymentConfig.gatewayEnabled && currentStep === 4) {
      setCurrentStep(confirmed ? 5 : 3);
      setMaxStep(prev => (prev === 4 ? 3 : prev));
    }
  }, [paymentConfig.gatewayEnabled, currentStep, confirmed]);

  const visibleSteps = useMemo(
    () =>
      paymentConfig.gatewayEnabled
        ? [
            { stepNum: 1 as StepNumber, label: '01 Experience' },
            { stepNum: 2 as StepNumber, label: '02 Booking Details' },
            { stepNum: 3 as StepNumber, label: '03 Guest Details' },
            { stepNum: 4 as StepNumber, label: '04 Payment' },
            { stepNum: 5 as StepNumber, label: '05 Confirmation' },
          ]
        : [
            { stepNum: 1 as StepNumber, label: '01 Experience' },
            { stepNum: 2 as StepNumber, label: '02 Booking Details' },
            { stepNum: 3 as StepNumber, label: '03 Guest Details' },
            { stepNum: 5 as StepNumber, label: '04 Confirmation' },
          ],
    [paymentConfig.gatewayEnabled]
  );

  const timesForDate = useMemo(() => slots.filter(s => s.date === selectedDate), [slots, selectedDate]);
  const selectedTimePref =
    TIME_PREFERENCES.find(t => t.id === timeChoice) ?? TIME_PREFERENCES[3];

  useEffect(() => {
    if (timesForDate.length === 0) return;
    const preferred = timesForDate.find(
      s => s.time === selectedTimePref.preferredTime && s.remaining > 0
    );
    const fallback = timesForDate.find(s => s.remaining > 0) ?? timesForDate[0];
    const resolved = preferred ?? fallback;
    if (resolved && resolved.id !== slotId) {
      setSlotId(resolved.id);
    }
  }, [timesForDate, selectedTimePref.preferredTime, slotId]);

  const selectedPlan = getExperiencePlan(planId);
  const selectedSlot = slots.find(s => s.id === slotId);
  const totalGuests = adults + children;
  const totalAmount = totalGuests * selectedPlan.price;
  const emailError = email.trim() ? validateEmail(email) : null;

  function invalidatePendingBooking() {
    if (pendingBooking || clientSecret || paymentGatewayUnavailable) {
      setPendingBooking(null);
      setClientSecret(null);
      setPaymentGatewayUnavailable(null);
      setMaxStep(prev => (prev > 3 ? 3 : prev));
    }
  }

  function goToStep(target: StepNumber) {
    setError('');
    setCurrentStep(target);
    setMaxStep(prev => (target > prev ? target : prev));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function canNavigateTo(stepNum: StepNumber): boolean {
    if (confirmed) return stepNum === 5;
    if (stepNum === 5) return false;
    if (stepNum === 4) return paymentConfig.gatewayEnabled && Boolean(pendingBooking);
    if (stepNum === 1 || stepNum === 2) return true;
    return stepNum <= maxStep;
  }

  function handleContinueFromBookingDetails() {
    setError('');
    if (!slotId) {
      setError('Please select a date and check-in slot.');
      return;
    }
    if (selectedSlot && totalGuests > selectedSlot.remaining) {
      setError(`Only ${selectedSlot.remaining} spaces remain for this slot.`);
      return;
    }
    goToStep(3);
  }

  async function initStripeIntent(ref: string) {
    const intentRes = await fetch('/api/payments/intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref }),
    });

    const intentData = await intentRes.json();
    if (!intentRes.ok) {
      if (intentRes.status === 503 && intentData.code === 'PAYMENT_NOT_CONFIGURED') {
        setPaymentGatewayUnavailable(intentData.error);
        return true;
      }
      if (intentRes.status === 403 && intentData.code === 'PAYMENT_DISABLED') {
        await refreshPaymentConfig();
        setConfirmationMethod('direct');
        setConfirmed(true);
        goToStep(5);
        return false;
      }
      setError(intentData.error || 'Unable to initialize online payment.');
      return false;
    }

    if (!stripePromise) {
      setPaymentGatewayUnavailable(
        'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is missing in environment configuration. Please set it in .env to render the secure payment form.'
      );
      return true;
    }

    setClientSecret(intentData.clientSecret);
    return true;
  }

  async function handleProceedToPayment(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setEmailTouched(true);
    setPhoneTouched(true);
    setPaymentGatewayUnavailable(null);

    if (!slotId) {
      setError('Please select a date and check-in slot.');
      return;
    }
    if (selectedSlot && totalGuests > selectedSlot.remaining) {
      setError(`Only ${selectedSlot.remaining} spaces remain for this slot.`);
      return;
    }
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Please enter your full name, email address, and phone number.');
      return;
    }
    const emailValidation = validateEmail(email);
    if (emailValidation) {
      setError(emailValidation);
      return;
    }
    const phoneValidation = validatePhone(phone, true);
    if (phoneValidation) {
      setError(phoneValidation);
      return;
    }

    setSubmitting(true);
    try {
      // Re-check latest admin payment gate toggle before deciding whether to show payment step
      let liveConfig = paymentConfig;
      try {
        const cfgRes = await fetch('/api/checkout/payment-config', { cache: 'no-store' });
        if (cfgRes.ok) {
          liveConfig = (await cfgRes.json()) as PublicPaymentGatewayConfig;
          setPaymentConfig(liveConfig);
        }
      } catch {
        // Keep current config
      }

      const bookingRes = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: selectedPlan.id,
          slotId,
          adults,
          children,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          country: country.trim(),
          requests: [
            selectedTimePref ? `Preferred time: ${selectedTimePref.label}` : '',
            requests.trim(),
          ]
            .filter(Boolean)
            .join(' · '),
        }),
      });

      const bookingData = await bookingRes.json();
      if (!bookingRes.ok) {
        setError(bookingData.error || 'Could not create reservation.');
        return;
      }

      const created: PendingBooking = {
        ref: bookingData.booking.ref,
        packageName: bookingData.booking.packageName || selectedPlan.name,
        date: bookingData.booking.date,
        time: bookingData.booking.time,
        adults: bookingData.booking.adults,
        children: bookingData.booking.children,
        total: bookingData.booking.total,
        currency: bookingData.booking.currency,
        name: name.trim(),
        email: email.trim(),
      };
      setPendingBooking(created);

      // When Payment Gate toggle is OFF in Admin Panel, skip Step 4 completely
      if (!liveConfig.gatewayEnabled) {
        setConfirmationMethod('direct');
        setConfirmed(true);
        goToStep(5);
        return;
      }

      if (liveConfig.enableOnlineCard) {
        const ok = await initStripeIntent(created.ref);
        if (!ok) return;
      }

      goToStep(4);
    } catch {
      setError('Network error while preparing checkout. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetForNewBooking() {
    setConfirmed(false);
    setPendingBooking(null);
    setClientSecret(null);
    setPaymentGatewayUnavailable(null);
    setConfirmationMethod('direct');
    setError('');
    setCurrentStep(1);
    setMaxStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      <Header />
      <main className="pt-16 md:pt-20">
        <section className="bg-navy py-16 text-white md:py-20">
          <div className="container-shell">
            <p className="text-xs font-semibold tracking-[0.18em] text-white/60 uppercase">
              Online Reservations · JBR, Dubai
            </p>
            <h1 className="h-display mt-3 text-4xl text-white md:text-5xl">
              {selectedPlan.name} — {selectedPlan.currency} {selectedPlan.price}
            </h1>

            <ol className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-6 text-xs font-medium">
              {visibleSteps.map(({ stepNum, label }) => {
                const active = stepNum === currentStep;
                const done = stepNum < currentStep || (stepNum <= maxStep && !active);
                const clickable = canNavigateTo(stepNum);

                return (
                  <li key={label} className="tabular-nums">
                    <button
                      type="button"
                      disabled={!clickable}
                      aria-current={active ? 'step' : undefined}
                      onClick={() => {
                        if (clickable && stepNum !== currentStep) {
                          goToStep(stepNum);
                        }
                      }}
                      className={`border-b-2 pb-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ocean ${
                        active
                          ? 'border-ocean font-semibold text-white'
                          : done && clickable
                            ? 'border-transparent text-ocean hover:border-ocean/60 hover:text-white cursor-pointer'
                            : clickable
                              ? 'border-transparent text-white/70 hover:text-white cursor-pointer'
                              : 'border-transparent text-white/45 cursor-not-allowed'
                      }`}
                    >
                      {label}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="section-pad bg-mist">
          <div className="container-shell grid gap-12 lg:grid-cols-[1.35fr_0.85fr] lg:gap-16">
            <div className="border border-navy/10 bg-white p-8 md:p-10">
              {currentStep === 5 && confirmed && pendingBooking ? (
                <div className="space-y-6">
                  <p className="kicker">
                    {paymentConfig.gatewayEnabled ? 'Step 5 · Confirmation' : 'Step 4 · Confirmation'}
                  </p>
                  <h2 className="h-display text-3xl text-navy">
                    Booking confirmed, {pendingBooking.name}.
                  </h2>
                  <p className="text-base leading-relaxed text-navy/70">
                    {confirmationMethod === 'card' ? (
                      <>
                        Your payment has been verified server-side and your reservation is confirmed. A confirmation email has been triggered for{' '}
                        <span className="font-medium text-navy">{pendingBooking.email}</span>.
                      </>
                    ) : confirmationMethod === 'centre' ? (
                      <>
                        Your reservation has been confirmed for settlement upon arrival at Solari JBR Beach Centre. Details have been sent for{' '}
                        <span className="font-medium text-navy">{pendingBooking.email}</span>.
                      </>
                    ) : confirmationMethod === 'whatsapp' ? (
                      <>
                        Your reservation is recorded. Use the WhatsApp desk button below to receive your official payment link. A copy has been recorded for{' '}
                        <span className="font-medium text-navy">{pendingBooking.email}</span>.
                      </>
                    ) : (
                      <>
                        Your reservation has been confirmed and routed to our JBR beachfront team. We will share your exact boarding details for{' '}
                        <span className="font-medium text-navy">{pendingBooking.email}</span>.
                      </>
                    )}
                  </p>

                  <dl className="divide-y divide-navy/10 border-y border-navy/10 text-sm">
                    <div className="flex justify-between py-3.5">
                      <dt className="text-navy/60">Booking Reference</dt>
                      <dd className="font-semibold text-navy tabular-nums">{pendingBooking.ref}</dd>
                    </div>
                    <div className="flex justify-between py-3.5">
                      <dt className="text-navy/60">Experience</dt>
                      <dd className="font-medium text-navy">{pendingBooking.packageName}</dd>
                    </div>
                    <div className="flex justify-between py-3.5">
                      <dt className="text-navy/60">Date &amp; Check-in</dt>
                      <dd className="font-medium text-navy tabular-nums">
                        {pendingBooking.date} · {pendingBooking.time} GST
                      </dd>
                    </div>
                    <div className="flex justify-between py-3.5">
                      <dt className="text-navy/60">Guests</dt>
                      <dd className="font-medium text-navy tabular-nums">
                        {pendingBooking.adults} adult(s)
                        {pendingBooking.children > 0 ? `, ${pendingBooking.children} child(ren)` : ''}
                      </dd>
                    </div>
                    {paymentConfig.gatewayEnabled && (
                      <div className="flex justify-between py-3.5">
                        <dt className="text-navy/60">Payment Option</dt>
                        <dd className="font-medium text-navy">
                          {confirmationMethod === 'card'
                            ? 'Online Card (Paid)'
                            : confirmationMethod === 'centre'
                              ? 'Pay at JBR Beach Centre'
                              : 'WhatsApp Payment Link'}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between py-3.5">
                      <dt className="text-navy/60">
                        {confirmationMethod === 'card'
                          ? 'Total Paid'
                          : confirmationMethod === 'centre'
                            ? 'Amount Due at JBR Centre'
                            : 'Total Amount'}
                      </dt>
                      <dd className="font-semibold text-ocean tabular-nums">
                        {pendingBooking.currency} {pendingBooking.total}
                      </dd>
                    </div>
                  </dl>

                  <p className="text-sm leading-relaxed text-navy/65">
                    {SITE.addressNote} {SITE.meetingPointNote}
                  </p>

                  <div className="flex flex-wrap gap-4 pt-2">
                    <a
                      href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
                        confirmationMethod === 'whatsapp'
                          ? `Hello Solari Sea Safari, please share the payment link for my booking ${pendingBooking.ref} (${pendingBooking.packageName}, ${pendingBooking.date} at ${pendingBooking.time} GST — ${pendingBooking.currency} ${pendingBooking.total}).`
                          : `Hello Solari Sea Safari, my confirmed booking reference is ${pendingBooking.ref} (${pendingBooking.packageName}) for ${pendingBooking.date} at ${pendingBooking.time} GST.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ocean"
                    >
                      {confirmationMethod === 'whatsapp'
                        ? 'Open WhatsApp Payment Link'
                        : 'Confirm Meeting Pin on WhatsApp'}
                    </a>
                    <button
                      type="button"
                      onClick={handleResetForNewBooking}
                      className="btn-outline-dark"
                    >
                      Book Another Experience
                    </button>
                    <Link href="/" className="btn-outline-dark">
                      Return Home
                    </Link>
                  </div>
                </div>
              ) : currentStep === 4 && paymentConfig.gatewayEnabled && pendingBooking ? (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="kicker">Step 4 · Payment Options</p>
                      <h2 className="h-display mt-2 text-3xl text-navy">Choose a payment option</h2>
                      <p className="mt-2 text-sm text-navy/65 tabular-nums">
                        Reserved Reference <span className="font-semibold text-navy">{pendingBooking.ref}</span> ·{' '}
                        {pendingBooking.packageName} · {pendingBooking.date} at {pendingBooking.time} GST
                      </p>
                    </div>
                  </div>

                  {error && (
                    <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                      {error}
                    </div>
                  )}

                  {enabledPaymentOptions.length === 0 ? (
                    <div className="space-y-4 border border-navy/15 bg-mist p-6 text-sm text-navy/75">
                      <p className="font-semibold text-navy">
                        No online payment methods are currently active.
                      </p>
                      <p>
                        Please message our JBR reservations desk on WhatsApp to finalize your booking{' '}
                        <span className="font-semibold text-navy">{pendingBooking.ref}</span>.
                      </p>
                      <div className="flex flex-wrap gap-3 pt-1">
                        <a
                          href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
                            `Hello Solari Sea Safari, I would like to complete booking ${pendingBooking.ref} (${pendingBooking.packageName}, ${pendingBooking.date} at ${pendingBooking.time} GST — ${pendingBooking.currency} ${pendingBooking.total}).`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-ocean"
                        >
                          Complete via WhatsApp Desk
                        </a>
                        <button
                          type="button"
                          onClick={() => goToStep(3)}
                          className="btn-outline-dark"
                        >
                          ← Back to Guest Details
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div
                        role="radiogroup"
                        aria-label="Available payment options"
                        className="space-y-3"
                      >
                        {enabledPaymentOptions.map(opt => {
                          const active = selectedPaymentOption === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => {
                                setError('');
                                setSelectedPaymentOption(opt.id);
                              }}
                              className={`w-full border p-4 text-left transition-colors ${
                                active
                                  ? 'border-ocean bg-ocean/[0.04]'
                                  : 'border-navy/15 bg-white hover:border-navy/35'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <span
                                  aria-hidden="true"
                                  className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                    active ? 'border-ocean' : 'border-navy/30'
                                  }`}
                                >
                                  {active && <span className="h-2 w-2 rounded-full bg-ocean" />}
                                </span>
                                <div>
                                  <p className="text-sm font-semibold text-navy">{opt.title}</p>
                                  <p className="mt-1 text-xs text-navy/65">{opt.subtitle}</p>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {selectedPaymentOption === 'card' && (
                        paymentGatewayUnavailable ? (
                          <div className="space-y-4 border border-navy/15 bg-mist p-6">
                            <p className="text-sm font-semibold text-navy">
                              Online Card Gateway Configuration Required
                            </p>
                            <p className="text-sm leading-relaxed text-navy/70">
                              {paymentGatewayUnavailable}
                            </p>
                            <p className="text-xs text-navy/60">
                              You can choose another available payment option above or finalize directly via WhatsApp.
                            </p>
                          </div>
                        ) : clientSecret && stripePromise ? (
                          <Elements stripe={stripePromise} options={{ clientSecret }}>
                            <StripePaymentForm
                              booking={pendingBooking}
                              onVerified={() => {
                                setConfirmationMethod('card');
                                setConfirmed(true);
                                goToStep(5);
                              }}
                              onError={setError}
                            />
                          </Elements>
                        ) : null
                      )}

                      {selectedPaymentOption === 'centre' && (
                        <div className="space-y-4 border border-navy/15 bg-mist p-6">
                          <p className="text-sm leading-relaxed text-navy/75">
                            Your seats will be held under reference{' '}
                            <span className="font-semibold text-navy">{pendingBooking.ref}</span>. Pay{' '}
                            <span className="font-semibold text-navy tabular-nums">
                              {pendingBooking.currency} {pendingBooking.total}
                            </span>{' '}
                            upon arrival at Solari JBR Beach Centre.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmationMethod('centre');
                              setConfirmed(true);
                              goToStep(5);
                            }}
                            className="btn-ocean w-full"
                          >
                            Confirm Reservation (Pay at JBR Centre)
                          </button>
                        </div>
                      )}

                      {selectedPaymentOption === 'whatsapp' && (
                        <div className="space-y-4 border border-navy/15 bg-mist p-6">
                          <p className="text-sm leading-relaxed text-navy/75">
                            Confirm your booking request under reference{' '}
                            <span className="font-semibold text-navy">{pendingBooking.ref}</span> and receive an official payment link on WhatsApp for{' '}
                            <span className="font-semibold text-navy tabular-nums">
                              {pendingBooking.currency} {pendingBooking.total}
                            </span>.
                          </p>
                          <div className="flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmationMethod('whatsapp');
                                setConfirmed(true);
                                goToStep(5);
                              }}
                              className="btn-ocean flex-1"
                            >
                              Confirm &amp; Request WhatsApp Payment Link
                            </button>
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => goToStep(3)}
                        className="btn-outline-dark"
                      >
                        ← Back to Guest Details
                      </button>
                    </>
                  )}
                </div>
              ) : currentStep === 3 ? (
                <form onSubmit={handleProceedToPayment} className="space-y-8" noValidate>
                  <div>
                    <p className="kicker">Step 3 · Guest Details</p>
                    <h2 className="h-display mt-2 text-2xl text-navy">
                      Customer information
                    </h2>
                    <p className="mt-2 text-sm text-navy/60 tabular-nums">
                      {selectedPlan.name} · {selectedDate} · {selectedSlot ? `${selectedSlot.time} GST` : ''} · {totalGuests} guest(s)
                    </p>
                  </div>

                  {error && (
                    <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                      {error}
                    </div>
                  )}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="g-name" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Full Name *
                      </label>
                      <input
                        id="g-name"
                        type="text"
                        required
                        value={name}
                        onChange={e => {
                          setName(e.target.value);
                          invalidatePendingBooking();
                        }}
                        placeholder="Full name as on passport/ID"
                        className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy focus:border-ocean focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="g-email" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Email Address *
                      </label>
                      <input
                        id="g-email"
                        type="email"
                        required
                        value={email}
                        onChange={e => {
                          setEmail(e.target.value);
                          invalidatePendingBooking();
                        }}
                        onBlur={() => setEmailTouched(true)}
                        placeholder="you@gmail.com"
                        aria-invalid={Boolean(emailTouched && emailError)}
                        className={`mt-2 w-full border px-4 py-3 text-sm text-navy focus:outline-none ${
                          emailTouched && emailError
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-navy/20 focus:border-ocean'
                        }`}
                      />
                      {emailTouched && emailError ? (
                        <p className="mt-1.5 text-xs text-red-700">{emailError}</p>
                      ) : email.trim() && !emailError ? (
                        <p className="mt-1.5 text-xs text-ocean">Valid email address</p>
                      ) : null}
                    </div>

                    <PhoneInput
                      id="g-phone"
                      label="Phone / WhatsApp *"
                      required
                      value={phone}
                      onChange={val => {
                        setPhone(val);
                        invalidatePendingBooking();
                      }}
                      touched={phoneTouched}
                      onBlur={() => setPhoneTouched(true)}
                      className="sm:col-span-2"
                    />

                    <div className="sm:col-span-2">
                      <label htmlFor="g-country" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Country
                      </label>
                      <input
                        id="g-country"
                        type="text"
                        value={country}
                        onChange={e => {
                          setCountry(e.target.value);
                          invalidatePendingBooking();
                        }}
                        placeholder="Country of residence"
                        className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy focus:border-ocean focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="g-requests" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                      Special Requests (Dietary Needs / Children Ages / Accessibility)
                    </label>
                    <textarea
                      id="g-requests"
                      rows={3}
                      value={requests}
                      onChange={e => {
                        setRequests(e.target.value);
                        invalidatePendingBooking();
                      }}
                      placeholder="Share dietary requirements, child ages or accessibility notes..."
                      className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy focus:border-ocean focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="btn-outline-dark"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || loadingSlots}
                      className="btn-ocean flex-1 disabled:opacity-60"
                    >
                      {submitting
                        ? 'Reserving Slot...'
                        : paymentConfig.gatewayEnabled
                          ? `Continue to Payment — ${selectedPlan.currency} ${totalAmount}`
                          : `Complete Booking — ${selectedPlan.currency} ${totalAmount}`}
                    </button>
                  </div>
                </form>
              ) : currentStep === 2 ? (
                <div className="space-y-8">
                  <div>
                    <p className="kicker">Step 2 · Booking Details</p>
                    <h2 className="h-display mt-2 text-2xl text-navy">
                      Select date, check-in slot &amp; guests
                    </h2>
                    <p className="mt-2 text-sm text-navy/60">
                      Selected plan:{' '}
                      <span className="font-semibold text-navy">
                        {selectedPlan.name} ({selectedPlan.currency} {selectedPlan.price} / person)
                      </span>
                    </p>
                  </div>

                  {error && (
                    <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                      {error}
                    </div>
                  )}

                  {loadingSlots ? (
                    <p className="text-sm text-navy/60">Checking live operating schedule...</p>
                  ) : slots.length === 0 ? (
                    <div className="border border-navy/15 bg-mist p-6 text-sm text-navy/75">
                      No upcoming operating slots are currently open online. Please message our team on WhatsApp or visit Contact &amp; Support to arrange your date.
                    </div>
                  ) : (
                    <BookingDateTimePicker
                      slots={slots}
                      selectedDate={selectedDate}
                      timeChoice={timeChoice}
                      selectedSlot={selectedSlot}
                      onSelectDate={isoDate => {
                        setSelectedDate(isoDate);
                        invalidatePendingBooking();
                      }}
                      onSelectTimeChoice={choice => {
                        setTimeChoice(choice);
                        invalidatePendingBooking();
                      }}
                    />
                  )}

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="adults" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Adults *
                      </label>
                      <input
                        id="adults"
                        type="number"
                        min={1}
                        max={20}
                        value={adults}
                        onChange={e => {
                          setAdults(Math.max(1, Math.min(20, Number(e.target.value) || 1)));
                          invalidatePendingBooking();
                        }}
                        className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy tabular-nums focus:border-ocean focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="children" className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
                        Children (if applicable)
                      </label>
                      <input
                        id="children"
                        type="number"
                        min={0}
                        max={10}
                        value={children}
                        onChange={e => {
                          setChildren(Math.max(0, Math.min(10, Number(e.target.value) || 0)));
                          invalidatePendingBooking();
                        }}
                        className="mt-2 w-full border border-navy/20 px-4 py-3 text-sm text-navy tabular-nums focus:border-ocean focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="btn-outline-dark"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      disabled={loadingSlots || slots.length === 0}
                      onClick={handleContinueFromBookingDetails}
                      className="btn-ocean flex-1 disabled:opacity-60"
                    >
                      Continue to Guest Details
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div>
                    <p className="kicker">Step 1 · Experience</p>
                    <h2 className="h-display mt-2 text-2xl text-navy">
                      Select your Solari experience plan
                    </h2>
                    <p className="mt-2 text-sm text-navy/65">
                      Choose one of our three JBR experiences. Your total updates automatically based on your selection and guest count.
                    </p>
                  </div>

                  <div role="radiogroup" aria-label="Solari experience plans" className="space-y-4">
                    {EXPERIENCE_PLANS.map(plan => {
                      const isSelected = plan.id === selectedPlan.id;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => {
                            if (plan.id !== planId) {
                              setPlanId(plan.id);
                              invalidatePendingBooking();
                            }
                          }}
                          className={`w-full border p-6 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean ${
                            isSelected
                              ? 'border-ocean bg-ocean/[0.04]'
                              : 'border-navy/15 bg-white hover:border-navy/40'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex items-start gap-3.5">
                              <span
                                aria-hidden="true"
                                className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                  isSelected ? 'border-ocean' : 'border-navy/30'
                                }`}
                              >
                                {isSelected && <span className="h-2 w-2 rounded-full bg-ocean" />}
                              </span>
                              <div>
                                <p className="text-xs font-semibold tracking-[0.16em] text-ocean uppercase">
                                  {plan.eyebrow}
                                </p>
                                <h3 className="h-display mt-1 text-xl text-navy">
                                  {plan.name}
                                </h3>
                              </div>
                            </div>
                            <p className="text-xl font-semibold text-navy tabular-nums">
                              {plan.currency} {plan.price}{' '}
                              <span className="text-xs font-normal text-navy/60">/ person</span>
                            </p>
                          </div>

                          <p className="mt-3 pl-7 text-sm leading-relaxed text-navy/70">
                            {plan.summary}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 pl-7 text-xs text-navy/75">
                            {plan.inclusions.map(item => (
                              <span key={item} className="inline-flex items-center gap-1.5">
                                <span className="text-ocean">✓</span>
                                <span>{item}</span>
                              </span>
                            ))}
                            {plan.excludedNote && (
                              <span className="inline-flex items-center gap-1.5 text-navy/50">
                                <span>—</span>
                                <span>{plan.excludedNote}</span>
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="btn-ocean w-full"
                  >
                    Continue to Booking Details
                  </button>
                </div>
              )}
            </div>

            <aside className="space-y-6">
              <div className="bg-navy p-8 text-white">
                <p className="text-xs font-semibold tracking-[0.18em] text-white/55 uppercase">
                  Experience Summary
                </p>
                <h2 className="h-display mt-2 text-2xl text-white">{selectedPlan.name}</h2>

                <dl className="mt-6 divide-y divide-white/10 border-y border-white/10 text-sm">
                  <div className="flex justify-between py-3.5">
                    <dt className="text-white/65">Rate per guest</dt>
                    <dd className="tabular-nums">
                      {selectedPlan.currency} {selectedPlan.price}
                    </dd>
                  </div>
                  <div className="flex justify-between py-3.5">
                    <dt className="text-white/65">Guests</dt>
                    <dd className="tabular-nums">
                      {adults} adult(s){children > 0 ? `, ${children} child(ren)` : ''}
                    </dd>
                  </div>
                  {selectedSlot && (
                    <div className="flex justify-between gap-4 py-3.5">
                      <dt className="text-white/65">Selected Slot</dt>
                      <dd className="text-right tabular-nums">
                        {selectedSlot.date} · {selectedTimePref.label} ({selectedSlot.time} GST)
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between py-4 text-base font-semibold">
                    <dt>Total</dt>
                    <dd className="text-white tabular-nums">
                      {selectedPlan.currency} {totalAmount}
                    </dd>
                  </div>
                </dl>

                <p className="mt-6 text-xs font-semibold tracking-[0.14em] text-white/50 uppercase">
                  Verified Inclusions
                </p>
                <ul className="mt-3 space-y-2.5 text-sm text-white/80">
                  {selectedPlan.inclusions.map(item => (
                    <li key={item} className="flex items-baseline gap-3">
                      <span className="text-xs text-ocean">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 space-y-1.5 border-t border-white/10 pt-4 text-xs text-white/55">
                  {selectedPlan.excludedNote && <p>Excludes: {selectedPlan.excludedNote}</p>}
                  {EXCLUSIONS.map(ex => (
                    <p key={ex}>Excludes: {ex}</p>
                  ))}
                </div>
              </div>

              <div className="border border-navy/10 bg-white p-6 text-sm leading-relaxed text-navy/70">
                <p className="font-semibold text-navy">Booking &amp; Cancellation Policy</p>
                <p className="mt-2">
                  {paymentConfig.gatewayEnabled
                    ? 'Complete payment using an available checkout option to confirm your reservation. Free cancellation up to 24 hours before the scheduled start time (GST); one complimentary date change is permitted with at least 24 hours notice.'
                    : 'Free cancellation up to 24 hours before the scheduled start time (GST); one complimentary date change is permitted with at least 24 hours notice.'}
                </p>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default function CheckoutClient({
  initialPaymentConfig,
}: {
  initialPaymentConfig: PublicPaymentGatewayConfig;
}) {
  return (
    <Suspense
      fallback={
        <>
          <Header />
          <main className="pt-16 md:pt-20">
            <section className="bg-navy py-16 text-white md:py-20">
              <div className="container-shell">
                <p className="text-xs font-semibold tracking-[0.18em] text-white/60 uppercase">
                  Online Reservations · JBR, Dubai
                </p>
                <h1 className="h-display mt-3 text-4xl text-white md:text-5xl">
                  Loading Checkout...
                </h1>
              </div>
            </section>
            <section className="section-pad bg-mist">
              <div className="container-shell h-96" />
            </section>
          </main>
          <Footer />
        </>
      }
    >
      <CheckoutContent initialPaymentConfig={initialPaymentConfig} />
    </Suspense>
  );
}
