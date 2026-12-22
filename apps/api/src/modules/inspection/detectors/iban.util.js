// Standard ISO 7064 MOD-97-10 checksum used by every real IBAN — lets
// the IBAN detector tell a real account number apart from a random
// string that merely looks like one. Not a detector itself, just math
// the iban.detector.js relies on (same role as luhn.util.js).
export function isValidIban(candidate) {
  const cleaned = candidate.replace(/\s/g, "").toUpperCase();
  if (cleaned.length < 15 || cleaned.length > 34) return false;
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(cleaned)) return false;

  // Move the first 4 characters (country code + check digits) to the
  // end, then convert every letter to digits (A=10 ... Z=35).
  const rearranged = cleaned.slice(4) + cleaned.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (letter) => (letter.charCodeAt(0) - 55).toString());

  // The numeric string is too large for a normal JS number, so the
  // mod-97 is computed incrementally, a few digits at a time.
  let remainder = 0;
  for (const digit of numeric) {
    remainder = (remainder * 10 + Number(digit)) % 97;
  }

  return remainder === 1;
}
