import { getSetting } from "./queries";

export type CategoryGroup = { name: string; slug: string; children: string[] };
export type CategoryGroupsConfig = { groups: CategoryGroup[] };

export const DEFAULT_CATEGORY_GROUPS: CategoryGroupsConfig = {
  groups: [
    {
      name: "Decorative LED Night Lights",
      slug: "decorative-led-night-lights",
      children: [
        "Decorative LED Night Lights",
        "Galaxy Starry Sky Projector Lights",
        "Outdoor Lights",
        "Custom LED Lighting OEM/ODM",
      ],
    },
  ],
};

export async function getCategoryGroups(): Promise<CategoryGroupsConfig> {
  const row = await getSetting("category_groups");
  const value = row?.value as CategoryGroupsConfig | undefined;
  if (value && Array.isArray(value.groups) && value.groups.length) return value;
  return DEFAULT_CATEGORY_GROUPS;
}

export function childrenForGroup(config: CategoryGroupsConfig, nameOrSlug: string): string[] {
  const group = config.groups.find(group => group.name === nameOrSlug || group.slug === nameOrSlug);
  return group ? group.children : [];
}
