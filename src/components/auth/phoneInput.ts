import type { ChangeEvent } from 'react';
import { flushSync } from 'react-dom';
import { formatRwandaPhone } from '../../data/rwandaAdminData';

const digitsOf = (value: string) => value.replace(/\D/g, '');

/**
 * onChange for a Rwandan phone field that formats as you type ("+250 7XX XXX XXX") without moving
 * the cursor: it stays after the same digit, so you can fix a digit in the middle. Deleting one of
 * the spaces the format adds deletes the digit before it instead.
 */
export function changePhoneKeepingCursor(
  e: ChangeEvent<HTMLInputElement>,
  previous: string,
  setValue: (value: string) => void
) {
  const input = e.target;
  let raw = input.value;
  let cursor = input.selectionStart ?? raw.length;

  // Backspace/Delete removed only a space: remove the digit before the cursor instead.
  if (raw.length < previous.length && digitsOf(raw) === digitsOf(previous) && cursor > 0) {
    const before = raw.slice(0, cursor);
    const lastDigit = before.search(/\d(?!.*\d)/);
    if (lastDigit >= 0) {
      raw = raw.slice(0, lastDigit) + raw.slice(lastDigit + 1);
      cursor = lastDigit;
    }
  }

  const digitsBeforeCursor = digitsOf(raw.slice(0, cursor)).length;
  const formatted = formatRwandaPhone(raw);
  // Apply the new value now, so the cursor can be placed straight after React writes it.
  flushSync(() => setValue(formatted));

  // Put the cursor right after the same number of digits in the formatted value.
  let position = formatted.length;
  if (digitsBeforeCursor === 0) {
    position = 0;
  } else {
    let seen = 0;
    for (let i = 0; i < formatted.length; i++) {
      if (/\d/.test(formatted[i])) seen += 1;
      if (seen === digitsBeforeCursor) {
        position = i + 1;
        break;
      }
    }
  }
  // After the country code, skip the space so typing continues in the number.
  if (position === 4 && formatted.length > 4) position = 5;
  if (document.activeElement === input) input.setSelectionRange(position, position);
}
