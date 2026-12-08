/**
 * Site-wide settings that are not part of the restaurant's menu JSON.
 * Prices are in EGP. Review these before going live.
 */
export const SITE_URL = "https://novasushi.com";

/** Added to the order total when the customer chooses delivery. */
export const DELIVERY_FEE = 30;

/** Add-ons are offered for food categories only (not drinks/appetizers). */
export const ADDON_CATEGORIES = [
  "cat-nova-signatures",
  "cat-traditional-maki",
  "cat-nigiri-sashimi",
  "cat-sharing-platters",
];

/** Build-your-bowl pricing (EGP). */
export const BOWL_PRICES = {
  rice: 150,
  salmon: 60,
  tuna: 60,
  avocado: 30,
  edamame: 20,
  cucumber: 15,
  mango: 25,
  seaweed: 20,
  sides: { miso: 70, gyoza: 95, prawn: 55 },
} as const;
