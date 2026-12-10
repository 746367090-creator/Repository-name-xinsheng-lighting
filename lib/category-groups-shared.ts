export type CategoryGroup = { name: string; slug: string; children: string[] };
export type CategoryGroupsConfig = { groups: CategoryGroup[] };

// A level-2 category belongs to one level-1 (top level) category.
export type L2Category = { id: string; parentId: string; name: string; slug: string; sort_order: number; published: boolean };
// Stored in site_settings under key "category_children" as { [parentCategoryId]: L2Category[] }.
export type CategoryChildrenMap = Record<string, L2Category[]>;

// Categories that should not appear in the navigation menu.
// Products in these categories remain available via "All Products" and search.
export const HIDDEN_MENU_CATEGORIES = ["Galaxy Starry Sky Projector Lights"];

export function isMenuHidden(name: string): boolean {
  return HIDDEN_MENU_CATEGORIES.includes(name);
}

// Legacy default groups kept as a fallback only; the live menu is now built from
// level-1 categories (product_categories) and their level-2 children (category_children).
export const DEFAULT_CATEGORY_GROUPS: CategoryGroupsConfig = {
  groups: [
    {
      name: "Decorative LED Night Lights",
      slug: "decorative-led-night-lights",
      children: ["Outdoor Lights", "Custom LED Lighting OEM/ODM"],
    },
  ],
};
