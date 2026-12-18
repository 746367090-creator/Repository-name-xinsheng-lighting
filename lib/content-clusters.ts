// Topic clusters for internal linking. Each cluster has a hub page and spoke
// pages (articles/cases/products) that should link back to the hub and to each
// other. Slugs are matched by substring so new product slugs in the same topic
// are picked up automatically.

export type ClusterLink = { href: string; label: string };

export type Cluster = {
  id: string;
  hub: ClusterLink;
  // any page whose slug/type matches gets the cluster block
  match: RegExp;
  links: ClusterLink[];
};

export const CLUSTERS: Cluster[] = [
  {
    id: "outdoor-ip",
    hub: { href: "/resources/ip44-vs-ip55-vs-ip65-outdoor-lighting", label: "IP44 vs IP55 vs IP65 explained" },
    match: /ip4|ip5|ip6|outdoor|solar|garden|pathway|bollard|resort|hotel/i,
    links: [
      { href: "/resources/ip44-vs-ip55-vs-ip65-outdoor-lighting", label: "IP44 vs IP55 vs IP65 outdoor lighting guide" },
      { href: "/resources/oem-outdoor-lighting-sourcing-checklist-importers", label: "Outdoor lighting sourcing checklist" },
      { href: "/resources/outdoor-lighting-solutions-hotels-resorts", label: "Resort & hotel outdoor lighting solutions" },
      { href: "/resources/water-wave-projection-lighting-outdoor-events", label: "Water-wave projection for outdoor events" },
    ],
  },
  {
    id: "christmas-seasonal",
    hub: { href: "/resources/christmas-projector-lights-buying-guide", label: "Christmas projector lights buying guide" },
    match: /christmas|snowflake|neon-winter|holiday|seasonal-retail|usb-projector|gift-set/i,
    links: [
      { href: "/resources/christmas-projector-lights-buying-guide", label: "Christmas projector lights buying guide" },
      { href: "/resources/snowflake-neon-winter-projector-lights", label: "Snowflake & neon winter projector guide" },
      { href: "/resources/christmas-laser-projector-seasonal-retail-program", label: "Christmas laser projector retail program" },
      { href: "/resources/usb-christmas-projector-seasonal-retail-case", label: "USB Christmas projector retail case" },
    ],
  },
  {
    id: "rgb-ambient",
    hub: { href: "/resources/rgb-ambient-light-for-room-buyer-guide", label: "RGB ambient light for room buyer guide" },
    match: /rgb|ambient|galaxy|starry|night-light|table-lamp|ocean-wave|nebula/i,
    links: [
      { href: "/resources/rgb-ambient-light-for-room-buyer-guide", label: "RGB ambient light for room buyer guide" },
      { href: "/resources/how-to-choose-an-rgb-ambient-table-lamp-or-rgb-projection-light", label: "RGB table lamp vs projection light" },
      { href: "/resources/galaxy-star-projector-lighting-oem-odm", label: "Galaxy star projector OEM/ODM" },
      { href: "/resources/galaxy-projector-wholesale-buying-guide", label: "Galaxy projector wholesale buying guide" },
    ],
  },
  {
    id: "oem-sourcing",
    hub: { href: "/resources/oem-vs-odm-led-lighting-complete-buyer-guide", label: "OEM vs ODM complete buyer guide" },
    match: /oem|odm|import|sourcing|supplier|manufacturer|factory|reliable-led/i,
    links: [
      { href: "/resources/oem-vs-odm-led-lighting-complete-buyer-guide", label: "OEM vs ODM complete buyer guide" },
      { href: "/resources/how-to-import-decorative-led-lighting-from-china", label: "Import decorative LED lighting from China" },
      { href: "/resources/choose-reliable-led-lighting-manufacturer-china", label: "Choose a reliable China lighting manufacturer" },
      { href: "/oem-odm", label: "Our OEM / ODM capabilities" },
    ],
  },
];

// Return clusters a given page belongs to, excluding links that point to itself.
export function clustersFor(href: string): Cluster[] {
  return CLUSTERS.filter((c) => c.match.test(href)).map((c) => ({
    ...c,
    links: c.links.filter((l) => l.href !== href),
  }));
}

// Pick the single most relevant hub guide for a product page, matched by
// category/name keywords. Products get one contextual link to avoid clutter.
const PRODUCT_GUIDE: { test: RegExp; href: string; label: string }[] = [
  { test: /christmas|laser|holiday|snowflake/i, href: "/resources/christmas-projector-lights-buying-guide", label: "Christmas projector buying guide →" },
  { test: /sad|daylight|10,?000.?lux/i, href: "/resources/sad-light-therapy-lamp-buying-guide", label: "SAD lamp buying guide →" },
  { test: /red.?light|therapy.?panel|660.?850/i, href: "/resources/red-light-therapy-panel-wavelengths-660nm-850nm", label: "Red light panel wavelength guide →" },
  { test: /galaxy|starry|nebula|ambient|rgb|night.?light/i, href: "/resources/rgb-ambient-light-for-room-buyer-guide", label: "RGB ambient light buyer guide →" },
  { test: /solar|garden|pathway|bollard|outdoor|water.?wave|projector.?outdoor/i, href: "/resources/ip44-vs-ip55-vs-ip65-outdoor-lighting", label: "Outdoor IP rating guide →" },
];

export function productGuide(slug: string, category?: string, name?: string) {
  const haystack = `${slug} ${category || ""} ${name || ""}`;
  return PRODUCT_GUIDE.find((g) => g.test.test(haystack)) || null;
}
