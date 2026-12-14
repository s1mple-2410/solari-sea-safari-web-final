import type { Activity, PriceOption } from './activity-data';

export const formatAED = (n: number) => `AED ${n.toLocaleString('en-US')}`;

export function guestLimits(opt: PriceOption) {
  return { min: opt.minGuests ?? 1, max: opt.maxGuests ?? 20 };
}

export function clampGuests(opt: PriceOption, guests: number) {
  const { min, max } = guestLimits(opt);
  return Math.min(max, Math.max(min, guests));
}

export function priceFor(opt: PriceOption, guests: number) {
  const g = clampGuests(opt, guests);
  switch (opt.unit) {
    case 'person': return opt.price * g;
    case 'jetski': return opt.price * Math.ceil(g / 2);
    case 'group': return opt.price;
  }
}

export function unitLabel(opt: PriceOption) {
  return opt.unit === 'person' ? 'per person' : opt.unit === 'jetski' ? 'per jet ski' : 'per booking';
}

export function startingPrice(a: Activity) {
  return Math.min(...a.options.map((o) => o.price));
}

export function durationLabel(min: number | null) {
  if (min == null) return null;
  if (min >= 60 && min % 60 === 0) {
    const hrs = min / 60;
    return hrs === 1 ? '1 hour' : `${hrs} hours`;
  }
  return `${min} min`;
}

export function activityDuration(a: Activity) {
  const ds = a.options.map((o) => o.durationMin).filter((d): d is number => d != null);
  if (!ds.length) return null;
  const min = Math.min(...ds), max = Math.max(...ds);
  return min === max ? durationLabel(min)! : `${durationLabel(min)} – ${durationLabel(max)}`;
}

export const policyText: Record<Activity['policy'], string[]> = {
  standard: [
    'Cancellations made at least 24 hours before your scheduled start time (Dubai time, GST) qualify for a full refund.',
    'One complimentary date change is permitted when requested at least 24 hours in advance, subject to availability, via operation@solariseasafari.ae or WhatsApp.',
    'Cancellations under 24 hours, no-shows and late arrivals after departure are non-refundable.',
  ],
  jetski: [
    'Cancellations made at least 24 hours before your scheduled start time (GST) qualify for a full refund.',
    'One complimentary date change is permitted with 24+ hours notice via operation@solariseasafari.ae or WhatsApp.',
    'Bookings are subject to weather and sea conditions.',
  ],
  jetboat: [
    'Cancellations made at least 24 hours before your scheduled start time (GST) qualify for a full refund.',
    'One complimentary date change is permitted with 24+ hours notice via operation@solariseasafari.ae or WhatsApp.',
    'If Solari cancels or cannot operate the boat journey due to unsafe weather, rough sea conditions or official maritime restrictions, a full refund or free reschedule applies.',
  ],
};
