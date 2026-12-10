import { getSetting } from "./queries";
import { isMenuHidden, DEFAULT_CATEGORY_GROUPS } from "./category-groups-shared";
import type { CategoryGroup, CategoryGroupsConfig } from "./category-groups-shared";
export type { CategoryGroup, CategoryGroupsConfig } from "./category-groups-shared";
export { isMenuHidden, HIDDEN_MENU_CATEGORIES } from "./category-groups-shared";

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
