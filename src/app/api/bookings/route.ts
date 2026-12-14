import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { bookingRef } from '@/lib/stripe';
import { EXPERIENCE_PLANS, getExperiencePlan } from '@/lib/site';
import { forwardToCrm } from '@/lib/crm-forward';
import { sanitizePhoneInput, validateEmail, validatePhone } from '@/lib/validation';
import { checkEmailDomainMx } from '@/lib/email-dns';

export const dynamic = 'force-dynamic';

// POST /api/bookings — create a PENDING booking (payment verification happens via /api/payments/intent + /api/payments/verify or webhook)
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });

  const { planId, slotId, adults, children, name, email, phone, country, requests } = body as Record<string, unknown>;
  const adultsN = Number(adults);
  const childrenN = Number(children || 0);

  if (planId !== undefined && planId !== null && !EXPERIENCE_PLANS.some(p => p.id === String(planId))) {
    return NextResponse.json({ error: 'Selected experience plan was not found.' }, { status: 400 });
  }
  const plan = getExperiencePlan(planId ? String(planId) : undefined);

  if (!slotId || !name || !email || !phone) {
    return NextResponse.json({ error: 'Missing required fields: slotId, name, email, phone.' }, { status: 400 });
  }
  if (!Number.isInteger(adultsN) || adultsN < 1 || adultsN > 20 || !Number.isInteger(childrenN) || childrenN < 0 || childrenN > 10) {
    return NextResponse.json({ error: 'Invalid guest numbers.' }, { status: 400 });
  }
  const emailValidation = validateEmail(String(email));
  if (emailValidation) {
    return NextResponse.json({ error: emailValidation }, { status: 400 });
  }
  const mxStatus = await checkEmailDomainMx(String(email));
  if (mxStatus === 'invalid') {
    return NextResponse.json({ error: 'This email domain cannot receive mail. Please enter a valid email address.' }, { status: 400 });
  }
  const cleanPhone = sanitizePhoneInput(String(phone));
  const phoneValidation = validatePhone(cleanPhone, true);
  if (phoneValidation) {
    return NextResponse.json({ error: phoneValidation }, { status: 400 });
  }

  try {
    const booking = await prisma.$transaction(async tx => {
      const slot = await tx.slot.findUnique({ where: { id: String(slotId) } });
      if (!slot) throw new Error('SLOT_NOT_FOUND');

      const agg = await tx.booking.aggregate({
        _sum: { adults: true, children: true },
        where: { slotId: slot.id, status: { in: ['PENDING', 'CONFIRMED'] } },
      });
      const bookedGuests = (agg._sum.adults ?? 0) + (agg._sum.children ?? 0);
      if (bookedGuests + adultsN + childrenN > slot.capacity) {
        throw new Error('SLOT_FULL');
      }

      return tx.booking.create({
        data: {
          ref: bookingRef(),
          packageName: plan.name,
          slotId: slot.id,
          date: slot.date,
          time: slot.time,
          adults: adultsN,
          children: childrenN,
          totalAmount: plan.price * (adultsN + childrenN),
          name: String(name).trim().slice(0, 120),
          email: String(email).trim().slice(0, 120),
          phone: cleanPhone.slice(0, 40),
          country: country ? String(country).trim().slice(0, 60) : null,
          requests: requests ? String(requests).trim().slice(0, 1000) : null,
        },
      });
    });

    await forwardToCrm('booking', {
      reference: booking.ref,
      status: booking.status,
      activity: plan.id,
      option: 'standard',
      date: booking.date,
      timePref: booking.time === '10:00' ? 'flexible' : booking.time === '15:00' ? 'afternoon' : 'sunset',
      slot: `${booking.time} GST`,
      guests: booking.adults + booking.children,
      estimatedTotalAED: booking.totalAmount,
      customer: {
        name: booking.name,
        email: booking.email,
        phone: booking.phone,
        notes: booking.requests || '',
      },
      billing: booking.country ? { country: booking.country, notes: booking.requests || '' } : null,
    });

    return NextResponse.json({
      booking: {
        ref: booking.ref,
        packageName: booking.packageName,
        date: booking.date,
        time: booking.time,
        adults: booking.adults,
        children: booking.children,
        total: booking.totalAmount,
        currency: booking.currency,
        status: booking.status,
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (msg === 'SLOT_NOT_FOUND') {
      return NextResponse.json({ error: 'Selected time slot was not found.' }, { status: 404 });
    }
    if (msg === 'SLOT_FULL') {
      return NextResponse.json({ error: 'Sorry, this time slot does not have enough capacity remaining.' }, { status: 409 });
    }
    console.error('[POST /api/bookings]', e);
    return NextResponse.json({ error: 'Unable to save booking.' }, { status: 500 });
  }
}
