import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://hoteltopperscorner.com";
  const routes = [
    "",
    "/rooms",
    "/rooms/deluxe-ac-room",
    "/rooms/super-deluxe-ac-room",
    "/rooms/family-four-bed-ac-room",
    "/rooms/gazebo-garden-view-cottage",
    "/rooms/static-caravan",
    "/rooms/tree-house",
    "/book",
    "/dining",
    "/experiences",
    "/weddings",
    "/gallery",
    "/reviews",
    "/contact",
    "/guide",
    "/pitch",
  ];

  return routes.map((r) => ({
    url: `${base}${r}`,
    lastModified: new Date(),
    changeFrequency: r === "" || r === "/rooms" ? "daily" : "weekly",
    priority: r === "" ? 1 : r.startsWith("/rooms") ? 0.9 : 0.7,
  }));
}
