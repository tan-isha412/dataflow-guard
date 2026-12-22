// Standard US ABA routing number checksum: 3*(d1+d4+d7) + 7*(d2+d5+d8)
// + 1*(d3+d6+d9) must be divisible by 10. Lets the detector tell a real
// routing number apart from a random 9-digit string.
export function isValidRoutingNumber(nineDigits) {
  if (!/^\d{9}$/.test(nineDigits)) return false;
  const d = nineDigits.split("").map(Number);
  const sum = 3 * (d[0] + d[3] + d[6]) + 7 * (d[1] + d[4] + d[7]) + 1 * (d[2] + d[5] + d[8]);
  return sum % 10 === 0;
}
