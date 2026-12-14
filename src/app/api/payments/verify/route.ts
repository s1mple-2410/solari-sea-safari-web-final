import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getStripe } from '@/lib/stripe';
import { sendConfirmationEmail } from '@/lib/email';
import { forwardToCrm } from '@/lib/crm-forward';

export const dynamic = 'force-dynamic';

// POST /api/payments/verify — server-side verification of Stripe PaymentIntent before confirming booking
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const ref = body?.ref ? String(body.ref) : '';
  const paymentIntentId = body?.paymentIntentId ? String(body.paymentIntentId) : '';

  if (!ref || !paymentIntentId) {
    return NextResponse.json({ error: 'Booking reference and paymentIntentId are required.' }, { status: 400 });
  }

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({ error: 'Payment gateway not configured.' }, { status: 503 });
  }

  const booking = await prisma.booking.findUnique({ where: { ref } });
  if (!booking) {
    return NextResponse.json({ error: 'Booking not found.' }, { status: 404 });
  }

  if (booking.paymentIntentId && booking.paymentIntentId !== paymentIntentId) {
    return NextResponse.json({ error: 'Payment intent mismatch.' }, { status: 400 });
  }

  const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
  if (intent.status !== 'succeeded') {
    return NextResponse.json(
      { error: `Payment has not succeeded yet (status: ${intent.status}).`, status: intent.status },
      { status: 402 }
    );
  }

  if (intent.amount_received < booking.totalAmount * 100) {
    return NextResponse.json({ error: 'Paid amount does not match booking total.' }, { status: 400 });
  }

  if (booking.status !== 'CONFIRMED') {
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: 'CONFIRMED', paymentIntentId: intent.id },
    });

    await sendConfirmationEmail(booking.email, {
      ref: booking.ref,
      packageName: booking.packageName,
      name: booking.name,
      date: booking.date,
      time: booking.time,
      adults: booking.adults,
      children: booking.children,
      total: booking.totalAmount,
      currency: booking.currency,
    });

    await forwardToCrm('booking', {
      reference: booking.ref,
      status: 'CONFIRMED',
      paymentStatus: 'Paid',
      date: booking.date,
      guests: booking.adults + booking.children,
      estimatedTotalAED: booking.totalAmount,
      customer: {
        name: booking.name,
        email: booking.email,
        phone: booking.phone,
      },
    });
  }

  return NextResponse.json({
    confirmed: true,
    booking: {
      ref: booking.ref,
      packageName: booking.packageName,
      date: booking.date,
      time: booking.time,
      adults: booking.adults,
      children: booking.children,
      total: booking.totalAmount,
      currency: booking.currency,
      name: booking.name,
      email: booking.email,
      status: 'CONFIRMED',
    },
  });
}
