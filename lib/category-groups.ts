import { getSetting, getCategories } from "./queries";
import { isMenuHidden } from "./category-groups-shared";
import type { CategoryGroup, CategoryGroupsConfig, CategoryChildrenMap, L2Category } from "./category-groups-shared";
export type { CategoryGroup, CategoryGroupsConfig, L2Category, CategoryChildrenMap } from "./category-groups-shared";
export { isMenuHidden, HIDDEN_MENU_CATEGORIES } from "./category-groups-shared";

function slugify(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function cleanChildren(children: L2Category[]): L2Category[] {
  return [...new Map(
    (children || [])
      .filter(c => c && c.name && !isMenuHidden(c.name))
      .map(c => [c.id || c.name, c] as [string, L2Category])
  ).values()]
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0) || a.name.localeCompare(b.name));
}

// Read the level-2 categories map from site_settings under "category_children".
export async function getCategoryChildren(): Promise<CategoryChildrenMap> {
  const row = await getSetting("category_children");
  const value = row?.value as CategoryChildrenMap | undefined;
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: CategoryChildrenMap = {};
  for (const [parentId, list] of Object.entries(value)) {
    if (Array.isArray(list)) out[parentId] = cleanChildren(list);
  }
  return out;
}

// Build a two-level menu config: every level-1 category that has published
// level-2 children becomes a group; level-1 categories with no children remain
// standalone and are rendered under "More categories" by the Header.
export async function getCategoryGroups(): Promise<CategoryGroupsConfig> {
  // Public menu data must use the cookie-free client, otherwise cookies()
  // makes the root layout dynamic and disables ISR for every page.
  const [categoryRows, childrenMap] = await Promise.all([getCategories(), getCategoryChildren()]);
  const groups: CategoryGroup[] = [];
  for (const category of categoryRows) {
    if (isMenuHidden(category.name) || category.published === false) continue;
    const children = (childrenMap[category.id] || [])
      .filter(c => c.published !== false)
      .map(c => c.name);
    if (children.length) {
      groups.push({ name: category.name, slug: category.slug || slugify(category.name), children });
    }
  }
  // No level-2 categories yet: all level-1 categories render flat under
  // "More categories" via the Header's standalone list.
  return { groups };
}

// Resolve a group's level-2 children by exact level-1 NAME only.
// Links always pass the category name (see Header.categoryHref), so matching on
// slug too can wrongly resolve a level-2 category whose name happens to equal a
// (possibly stale/mistyped) level-1 slug. That made such products disappear.
export function childrenForGroup(config: CategoryGroupsConfig, name: string): string[] {
  const group = config.groups.find(group => group.name === name);
  return group ? group.children : [];
}

// Ordered level-1 categories with their published level-2 children for the
// front-end mega menu. Order follows the admin sort_order from getCategories().
export async function getCategoryMenuTree(): Promise<{ name: string; children: string[] }[]> {
  // Keep public pages static/ISR-cacheable by avoiding the cookie-based client.
  const [categoryRows, childrenMap] = await Promise.all([getCategories(), getCategoryChildren()]);
  return categoryRows
    .filter(row => row.published !== false && !isMenuHidden(row.name))
    .map(row => ({
      name: row.name,
      children: (childrenMap[row.id] || []).filter(c => c.published !== false).map(c => c.name),
    }));
}
