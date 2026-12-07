export type DesignCategory =
  | "Gold Zari Work"
  | "Floral Colour Work"
  | "Peacock & Pastel"
  | "Sequin Work";

export type DesignFilter = "All" | DesignCategory | (string & {});

export interface Design {
  id: string;
  number: string;
  category: string;
  image: string;
  title?: string;
  price?: string;
  notes?: string;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Category ranges exactly as the studio publishes them. */
const RANGES: { category: DesignCategory; from: number; to: number }[] = [
  { category: "Gold Zari Work", from: 1, to: 15 },
  { category: "Peacock & Pastel", from: 16, to: 30 },
  { category: "Floral Colour Work", from: 31, to: 60 },
  { category: "Gold Zari Work", from: 61, to: 75 },
  { category: "Sequin Work", from: 76, to: 83 },
];

/**
 * Sheet files mirror the studio collection one-to-one, so replacing a sheet is
 * as simple as overwriting /public/designs/design-01.jpg … design-83.jpg.
 */
export const designs: Design[] = Array.from({ length: 83 }, (_, index) => {
  const value = index + 1;
  const range = RANGES.find((entry) => value >= entry.from && value <= entry.to)!;

  return {
    id: `design-${pad(value)}`,
    number: pad(value),
    category: range.category,
    image: `/designs/design-${pad(value)}.jpg`,
  };
});

export const designCategories: DesignFilter[] = [
  "All",
  "Gold Zari Work",
  "Floral Colour Work",
  "Peacock & Pastel",
  "Sequin Work",
];

export function designCount(category: DesignFilter): number {
  return category === "All"
    ? designs.length
    : designs.filter((design) => design.category === category).length;
}
