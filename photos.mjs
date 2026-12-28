// Real photos, each set in the site's gold frame by `node scripts/photos.cjs`, which writes assets/photos/*.webp.
// Numbers are from Pexels (https://www.pexels.com/license/): free for business use, may be edited, no credit needed.
// Names (bhat-river, bhat, mandir) are pictures Jay supplied on 28 December 2026.
// name: [picture, frame, middle of the crop across, middle of the crop down, crop width], each as a share of the photo.
export const sizes = { hero: [600, 660], arch: [560, 580], wide: [900, 520] };
export const photos = {
  shivling: [36679932, "hero", 0.56, 0.62, 0.86],
  naag: [37701166, "arch", 0.5, 0.52, 0.9],
  naga: [38312877, "arch", 0.52, 0.5, 0.62],
  shiva: [3810915, "arch", 0.5, 0.55, 1],
  flowers: [39237028, "arch", 0.48, 0.55, 0.58],
  "bhat-puja": ["bhat-river", "arch", 0.44, 0.375, 0.58], // or the earlier one: ["bhat", "arch", 0.665, 0.6, 0.54]
  temple: ["mandir", "wide", 0.5, 0.45, 0.97],
  linga: [18354294, "arch", 0.55, 0.7, 0.9],
  havan: [37531063, "arch", 0.52, 0.5, 0.64],
  fire: [36180094, "arch", 0.55, 0.68, 0.95],
  kalash: [13042375, "arch", 0.5, 0.52, 1],
  coconut: [29226134, "arch", 0.44, 0.56, 0.92],
  kumbh: [34484946, "arch", 0.52, 0.5, 0.96],
  ark: [39139237, "arch", 0.5, 0.52, 0.98],
  vivah: [40195835, "arch", 0.5, 0.55, 0.96],
  thali: [38109564, "arch", 0.5, 0.52, 0.64],
  diya: [39993808, "arch", 0.58, 0.5, 0.64],
  eclipse: [39022924, "arch", 0.5, 0.5, 0.5],
  ghat: [38087491, "wide", 0.5, 0.5, 0.86],
  shipra: [11663430, "wide", 0.52, 0.42, 0.98],
  aarti: [38087489, "wide", 0.52, 0.55, 0.9],
};
// The round pictures: the same, without a frame name.
export const medalPhotos = {
  mangal: [18354294, 0.56, 0.66, 0.62],
  bhat: ["bhat-river", 0.455, 0.45, 0.5], // or ["bhat", 0.655, 0.56, 0.34]
  temple: ["mandir", 0.21, 0.32, 0.36],
  naag: [37701166, 0.53, 0.47, 0.5],
  rahu: [39022924, 0.5, 0.5, 0.36],
  fire: [37531063, 0.57, 0.38, 0.36],
  kumbh: [34484946, 0.52, 0.4, 0.72],
  match: [39440951, 0.6, 0.45, 0.5],
  days: [39993808, 0.5, 0.52, 0.42],
  list: [38109564, 0.52, 0.6, 0.6],
  road: [38087491, 0.62, 0.36, 0.42],
};
