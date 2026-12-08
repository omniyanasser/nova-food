export type Restaurant = {
  name: string;
  japaneseName: string;
  concept: string;
  currency: string;
  isAvailable: boolean;
  contact: string;
  address: string;
  operatingHours: string;
};

export type Category = {
  id: string;
  name: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
};

export type MenuItem = {
  id: string;
  categoryId: string;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  pieces: number;
  prepTimeMinutes: number;
  spiceLevel: string;
  dietaryTags: string[];
  imageUrl: string;
  isFeatured: boolean;
  isAvailable: boolean;
};

/** Menu item plus a flag telling the UI whether its photo exists in /public. */
export type MenuItemView = MenuItem & { hasImage: boolean };

export type AddOn = {
  id: string;
  name: string;
  price: number;
  isAvailable: boolean;
};

export type MenuSection = Category & { items: MenuItemView[] };

export type CartLine = {
  key: string;
  kind: "menu" | "bowl";
  itemId: string;
  name: string;
  unitPrice: number;
  qty: number;
  addOns: { id: string; name: string; price: number }[];
  details?: string;
  imageUrl?: string;
};
