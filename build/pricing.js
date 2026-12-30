/**
 * Cmgo price estimate: the one place prices live.
 *
 * These are final customer prices per piece, with ONE print already included.
 * This file is readable by anyone who opens the page, so it holds selling prices only:
 * never put supplier costs or a markup in here.
 * The customiser shows the result as an estimate; the final price is confirmed on review.
 */
export const PRICING = {
  currency: 'AUD',

  // Price per piece with one print, by AS Colour style code.
  prices: {
    // tees and tanks
    '5001': 25, '5026': 31, '5020': 35, '5025': 25, '5080': 37, '5052': 23, '5040': 31, '5085': 39,
    '4001': 25, '4062': 25, '4034': 37, '4035': 31,
    // crews and hoods
    '5145': 67, '5161': 62, '5146': 70, '5151': 74, '5148': 74,
    '4160': 57, '4161': 62, '4168': 57,
    // tote, apron, cap
    '1001': 20, '1082': 36, '1130': 25,
  },

  // Each print after the first, by where it goes. Areas not listed use `default`.
  // The dearest print on the garment is the included one.
  extraPrint: { front: 10, back: 10, sleeve_left: 7, sleeve_right: 7, default: 10 },

  // Quantity discount on the whole piece, biggest first.
  bulk: [{ from: 100, off: 0.10 }, { from: 50, off: 0.05 }],

  // Style a customiser product stands for when it is opened without a pick on the conveyor.
  defaultRef: {
    'tee-classic': '5026', 'tee-staple-5001': '5001', 'hoodie-heavy': '5146', 'hoodie-5146': '5146',
    'tank-crop': '4035', 'tank-reg': '5025', 'cap-sixpanel': '1130', 'tote-1001': '1001',
    'tank-barnard-5025': '5025', 'crew-heavy-5145': '5145', 'crew-wos-relax-4160': '4160', 'apron-carrie-1082': '1082',
    'polo-hivis-6hvnc': '6HVNC', 'vest-hivis-6dnsz': '6DNSZ', 'shirt-hivis-bs6896': 'BS6896',
  },
};

const cents = (n) => Math.round(n * 100) / 100;

/**
 * Price one design. Returns null when the style has no price on file.
 * @param ref     style code
 * @param areaIds print areas that have artwork on them
 * @param qty     total pieces across all sizes
 */
export function estimate(ref, areaIds, qty) {
  const base = PRICING.prices[String(ref ?? '')];
  if (base == null) return null;
  const prints = areaIds.map((id) => ({ id, price: PRICING.extraPrint[id] ?? PRICING.extraPrint.default, included: false }));
  if (prints.length) {
    const free = prints.reduce((a, b) => (b.price > a.price ? b : a));
    free.price = 0; free.included = true;
  }
  const full = base + prints.reduce((s, x) => s + x.price, 0);
  const tier = PRICING.bulk.find((t) => qty >= t.from) ?? null;
  const saving = tier ? cents(full * tier.off) : 0;
  const each = cents(full - saving);
  return { base, prints, tier, saving, each, total: cents(each * qty) };
}
