import { getService, services, type Service, type ServiceCategory } from "./catalog.ts";

export type CategoryFilter = "all" | ServiceCategory;
export type SortKey = "featured" | "name" | "duration";

export type DiscoveryState = {
  category: CategoryFilter;
  query: string;
  sort: SortKey;
};

export const DEFAULT_DISCOVERY: DiscoveryState = {
  category: "all",
  query: "",
  sort: "featured",
};

export const MAX_COMPARE = 2;

const CATEGORIES: readonly CategoryFilter[] = ["all", "Examination", "Eyewear"];
const SORT_KEYS: readonly SortKey[] = ["featured", "name", "duration"];

export function parseCategory(value: unknown): CategoryFilter {
  return CATEGORIES.find((category) => category === value) ?? DEFAULT_DISCOVERY.category;
}

export function parseSort(value: unknown): SortKey {
  return SORT_KEYS.find((key) => key === value) ?? DEFAULT_DISCOVERY.sort;
}

export function filterByCategory(list: readonly Service[], category: CategoryFilter): Service[] {
  return category === "all" ? [...list] : list.filter((service) => service.category === category);
}

export function searchServices(list: readonly Service[], query: string): Service[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return [...list];
  }

  return list.filter((service) => {
    const text = `${service.title} ${service.summary}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

function compareByName(a: Service, b: Service): number {
  return a.title.localeCompare(b.title, "en", { sensitivity: "base" });
}

export function sortServices(list: readonly Service[], sort: SortKey): Service[] {
  const catalogIndex = (service: Service) => services.findIndex((item) => item.id === service.id);
  const sorted = list.map((service, position) => ({ service, position }));

  sorted.sort((a, b) => {
    let order = 0;
    if (sort === "name") {
      order = compareByName(a.service, b.service);
    } else if (sort === "duration") {
      order = a.service.minutes - b.service.minutes || compareByName(a.service, b.service);
    } else {
      order = catalogIndex(a.service) - catalogIndex(b.service);
    }
    return order || a.position - b.position;
  });

  return sorted.map((entry) => entry.service);
}

export function discoverServices(list: readonly Service[], state: DiscoveryState): Service[] {
  return sortServices(searchServices(filterByCategory(list, state.category), state.query), state.sort);
}

export function formatResultCount(count: number): string {
  if (count === 0) {
    return "No services found";
  }
  return count === 1 ? "1 service found" : `${count} services found`;
}

export function toggleCompare(
  ids: readonly string[],
  id: string,
): { ids: string[]; blocked: boolean } {
  if (ids.includes(id)) {
    return { ids: ids.filter((item) => item !== id), blocked: false };
  }
  if (!getService(id)) {
    return { ids: [...ids], blocked: false };
  }
  if (ids.length >= MAX_COMPARE) {
    return { ids: [...ids], blocked: true };
  }
  return { ids: [...ids, id], blocked: false };
}

export function pruneCompare(ids: readonly string[]): string[] {
  const unique = ids.filter((id, index) => getService(id) && ids.indexOf(id) === index);
  return unique.slice(0, MAX_COMPARE);
}

export function getComparedServices(ids: readonly string[]): Service[] {
  return pruneCompare(ids).flatMap((id) => getService(id) ?? []);
}
