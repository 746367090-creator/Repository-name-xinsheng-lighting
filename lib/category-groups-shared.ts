export type CategoryGroup = { name: string; slug: string; children: string[] };
export type CategoryGroupsConfig = { groups: CategoryGroup[] };

// Categories that should not appear in the navigation menu.
// Products in these categories remain available via "All Products" and search.
export const HIDDEN_MENU_CATEGORIES = ["Galaxy Starry Sky Projector Lights"];

export function isMenuHidden(name: string): boolean {
  return HIDDEN_MENU_CATEGORIES.includes(name);
}

export const DEFAULT_CATEGORY_GROUPS: CategoryGroupsConfig = {
  groups: [
    {
      name: "Decorative LED Night Lights",
      slug: "decorative-led-night-lights",
      children: [
        "Decorative LED Night Lights",
        "Outdoor Lights",
        "Custom LED Lighting OEM/ODM",
      ],
    },
  ],
};
