export const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export type CropCategory = (typeof CROP_CATEGORIES)[number];

export const BATCH_STATUSES = ["open", "dispatched", "delivered", "cancelled"] as const;
export type BatchStatus = (typeof BATCH_STATUSES)[number];

export const BATCH_SORT_OPTIONS = [
  { value: "latest", label: "Latest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "harvest-soonest", label: "Harvest Soonest" },
] as const;

export type BatchSort = (typeof BATCH_SORT_OPTIONS)[number]["value"];
