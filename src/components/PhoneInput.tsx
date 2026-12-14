'use client';

import { useEffect, useState } from 'react';
import { PHONE_MAX_DIGITS, sanitizePhoneInput, validatePhone } from '@/lib/validation';

export interface CountryDialCode {
  iso: string;
  name: string;
  code: string;
}

export const COUNTRY_DIAL_CODES: CountryDialCode[] = [
  { iso: 'AE', name: 'UAE', code: '+971' },
  { iso: 'SA', name: 'Saudi Arabia', code: '+966' },
  { iso: 'QA', name: 'Qatar', code: '+974' },
  { iso: 'KW', name: 'Kuwait', code: '+965' },
  { iso: 'BH', name: 'Bahrain', code: '+973' },
  { iso: 'OM', name: 'Oman', code: '+968' },
  { iso: 'IN', name: 'India', code: '+91' },
  { iso: 'PK', name: 'Pakistan', code: '+92' },
  { iso: 'GB', name: 'UK', code: '+44' },
  { iso: 'US', name: 'USA / Canada', code: '+1' },
  { iso: 'AU', name: 'Australia', code: '+61' },
  { iso: 'DE', name: 'Germany', code: '+49' },
  { iso: 'FR', name: 'France', code: '+33' },
  { iso: 'IT', name: 'Italy', code: '+39' },
  { iso: 'ES', name: 'Spain', code: '+34' },
  { iso: 'NL', name: 'Netherlands', code: '+31' },
  { iso: 'CH', name: 'Switzerland', code: '+41' },
  { iso: 'AT', name: 'Austria', code: '+43' },
  { iso: 'BE', name: 'Belgium', code: '+32' },
  { iso: 'SE', name: 'Sweden', code: '+46' },
  { iso: 'NO', name: 'Norway', code: '+47' },
  { iso: 'DK', name: 'Denmark', code: '+45' },
  { iso: 'IE', name: 'Ireland', code: '+353' },
  { iso: 'PT', name: 'Portugal', code: '+351' },
  { iso: 'GR', name: 'Greece', code: '+30' },
  { iso: 'PL', name: 'Poland', code: '+48' },
  { iso: 'RU', name: 'Russia', code: '+7' },
  { iso: 'TR', name: 'Turkey', code: '+90' },
  { iso: 'EG', name: 'Egypt', code: '+20' },
  { iso: 'JO', name: 'Jordan', code: '+962' },
  { iso: 'LB', name: 'Lebanon', code: '+961' },
  { iso: 'MA', name: 'Morocco', code: '+212' },
  { iso: 'ZA', name: 'South Africa', code: '+27' },
  { iso: 'NG', name: 'Nigeria', code: '+234' },
  { iso: 'KE', name: 'Kenya', code: '+254' },
  { iso: 'CN', name: 'China', code: '+86' },
  { iso: 'HK', name: 'Hong Kong', code: '+852' },
  { iso: 'JP', name: 'Japan', code: '+81' },
  { iso: 'KR', name: 'South Korea', code: '+82' },
  { iso: 'SG', name: 'Singapore', code: '+65' },
  { iso: 'MY', name: 'Malaysia', code: '+60' },
  { iso: 'ID', name: 'Indonesia', code: '+62' },
  { iso: 'TH', name: 'Thailand', code: '+66' },
  { iso: 'PH', name: 'Philippines', code: '+63' },
  { iso: 'BD', name: 'Bangladesh', code: '+880' },
  { iso: 'LK', name: 'Sri Lanka', code: '+94' },
  { iso: 'NP', name: 'Nepal', code: '+977' },
  { iso: 'BR', name: 'Brazil', code: '+55' },
  { iso: 'MX', name: 'Mexico', code: '+52' },
  { iso: 'AR', name: 'Argentina', code: '+54' },
  { iso: 'NZ', name: 'New Zealand', code: '+64' },
];

interface PhoneInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (fullPhone: string) => void;
  required?: boolean;
  touched?: boolean;
  onBlur?: () => void;
  className?: string;
}

/**
 * Splits international phone entry into a country-code selector and a restricted
 * input field that accepts digits (0-9) and an optional leading '+' only.
 */
export default function PhoneInput({
  id,
  label,
  value,
  onChange,
  required = false,
  touched = false,
  onBlur,
  className = '',
}: PhoneInputProps) {
  const [dialCode, setDialCode] = useState<string>('+971');
  const [localNumber, setLocalNumber] = useState<string>('');

  useEffect(() => {
    if (!value && localNumber) {
      setLocalNumber('');
    }
  }, [value, localNumber]);

  const phoneError = value.trim()
    ? validatePhone(value, required)
    : required && touched
      ? 'Please enter your phone number.'
      : null;

  const hasError = Boolean(touched && phoneError);

  function handleDialCodeChange(nextCode: string) {
    setDialCode(nextCode);

    if (!localNumber) {
      onChange('');
      return;
    }

    if (nextCode === '') {
      const customValue = value.startsWith('+')
        ? value
        : localNumber.startsWith('+')
          ? localNumber
          : `+${localNumber.replace(/\D/g, '')}`.slice(0, PHONE_MAX_DIGITS + 1);
      setLocalNumber(customValue);
      onChange(customValue);
      return;
    }

    const prefixDigits = nextCode.replace(/\D/g, '');
    const maxLocalDigits = Math.max(1, PHONE_MAX_DIGITS - prefixDigits.length);
    const cleanDigits = localNumber.replace(/\D/g, '').slice(0, maxLocalDigits);
    setLocalNumber(cleanDigits);
    onChange(cleanDigits ? `${nextCode}${cleanDigits}` : '');
  }

  function handleNumberChange(raw: string) {
    const sanitized = sanitizePhoneInput(raw);

    if (sanitized.startsWith('+')) {
      setDialCode('');
      setLocalNumber(sanitized);
      onChange(sanitized);
      return;
    }

    const prefixDigits = dialCode.replace(/\D/g, '');
    const maxLocalDigits = Math.max(1, PHONE_MAX_DIGITS - prefixDigits.length);
    const capped = sanitized.slice(0, maxLocalDigits);
    setLocalNumber(capped);
    onChange(capped ? `${dialCode}${capped}` : '');
  }

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="block text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase"
      >
        {label}
      </label>

      <div className="mt-2 flex gap-2">
        <select
          id={`${id}-country`}
          aria-label="Country code"
          value={dialCode}
          onChange={e => handleDialCodeChange(e.target.value)}
          className="w-[152px] shrink-0 border border-navy/20 bg-white px-3 py-3 text-sm text-navy tabular-nums focus:border-ocean focus:outline-none sm:w-[180px]"
        >
          {COUNTRY_DIAL_CODES.map(c => (
            <option key={`${c.iso}-${c.code}`} value={c.code}>
              {c.name} ({c.code})
            </option>
          ))}
          <option value="">Other (+)</option>
        </select>

        <input
          id={id}
          type="tel"
          inputMode="tel"
          required={required}
          value={localNumber}
          onChange={e => handleNumberChange(e.target.value)}
          onBlur={onBlur}
          placeholder={dialCode === '' ? '+971500000000' : '500000000'}
          aria-invalid={hasError}
          className={`min-w-0 flex-1 border px-4 py-3 text-sm text-navy tabular-nums focus:outline-none ${
            hasError
              ? 'border-red-400 focus:border-red-500'
              : 'border-navy/20 focus:border-ocean'
          }`}
        />
      </div>

      {hasError ? (
        <p className="mt-1.5 text-xs text-red-700">{phoneError}</p>
      ) : value.trim() && !validatePhone(value, required) ? (
        <p className="mt-1.5 text-xs text-ocean">Valid phone number ({value})</p>
      ) : (
        <p className="mt-1.5 text-xs text-navy/50">
          Select country code &amp; enter digits, or type + for custom code
        </p>
      )}
    </div>
  );
}
