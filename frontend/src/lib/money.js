// Money in this system is always two separate amounts: USD and Kz. They are never added
// together or converted, so every screen shows them side by side.
export function fmtAmount(value) {
  const n = Number(value || 0);
  return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function moneyText(usd, kz) {
  const parts = [];
  if (Number(usd)) parts.push(`USD ${fmtAmount(usd)}`);
  if (Number(kz)) parts.push(`Kz ${fmtAmount(kz)}`);
  return parts.length ? parts.join(' · ') : 'USD 0';
}

export function hasKz(kz) {
  return Number(kz) !== 0;
}
