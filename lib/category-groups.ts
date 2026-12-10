import { getSetting } from "./queries";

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

function cleanGroups(groups: CategoryGroup[]): CategoryGroup[] {
  return groups
    .filter(Boolean)
    .map(group => ({
      ...group,
      children: [...new Set((group.children || []).filter(child => child && !isMenuHidden(child)))],
    }));
}

export async function getCategoryGroups(): Promise<CategoryGroupsConfig> {
  const row = await getSetting("category_groups");
  const value = row?.value as CategoryGroupsConfig | undefined;
  if (value && Array.isArray(value.groups) && value.groups.length) {
    return { groups: cleanGroups(value.groups) };
  }
  return { groups: cleanGroups(DEFAULT_CATEGORY_GROUPS.groups) };
}

export function childrenForGroup(config: CategoryGroupsConfig, nameOrSlug: string): string[] {
  const group = config.groups.find(group => group.name === nameOrSlug || group.slug === nameOrSlug);
  return group ? group.children : [];
}
