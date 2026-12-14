// Business details for Solari Sea Safari Dubai (https://solariseasafari.ae).
export const site = {
  name: 'Solari Sea Safari Dubai',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  phone: '+971 50 826 2185',
  phoneHref: 'tel:+971508262185',
  whatsappNumber: '971508262185',
  email: 'operation@solariseasafari.ae',
  bookingEmail: 'operation@solariseasafari.ae',
  established: 2026,
  social: {
    instagram: 'https://www.instagram.com/solariseasafaridubai/',
    facebook: 'https://www.instagram.com/solariseasafaridubai/',
  },
  privacyUrl: 'https://solariseasafari.ae/booking-policy',
  termsUrl: 'https://solariseasafari.ae/booking-policy',
  onlinePaymentEnabled: process.env.NEXT_PUBLIC_ONLINE_PAYMENT === 'true',
};

export function whatsappLink(text?: string) {
  const q = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${site.whatsappNumber}${q}`;
}
