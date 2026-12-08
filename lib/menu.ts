import "server-only";
import fs from "node:fs";
import path from "node:path";
import restaurantData from "@/data/restaurant.json";
import categoriesData from "@/data/categories.json";
import itemsData from "@/data/items.json";
import addOnsData from "@/data/addons.json";
import type { AddOn, Category, MenuItem, MenuItemView, MenuSection, Restaurant } from "./types";

const publicDir = path.join(process.cwd(), "public");

function hasPublicFile(url: string): boolean {
  if (!url.startsWith("/")) return false;
  return fs.existsSync(path.join(publicDir, url));
}

export function getRestaurant(): Restaurant {
  return restaurantData.restaurant;
}

export function getAddOns(): AddOn[] {
  return (addOnsData.addOns as AddOn[]).filter((a) => a.isAvailable);
}

export function getItems(): MenuItemView[] {
  return (itemsData.items as MenuItem[])
    .filter((i) => i.isAvailable)
    .map((i) => ({ ...i, hasImage: hasPublicFile(i.imageUrl) }));
}

export function getMenu(): MenuSection[] {
  const items = getItems();
  return (categoriesData.categories as Category[])
    .filter((c) => c.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((c) => ({ ...c, items: items.filter((i) => i.categoryId === c.id) }))
    .filter((s) => s.items.length > 0);
}

export function getFeatured(): MenuItemView[] {
  return getItems().filter((i) => i.isFeatured);
}
