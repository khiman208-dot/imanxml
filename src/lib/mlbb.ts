import rawMlbb from "@/data/mlbb-data.json";
import type { MlbbDataset } from "@/lib/types";

export const mlbbData = rawMlbb as MlbbDataset;

export function getAllHeroes() {
  return mlbbData.heroes;
}

export function getSkinCategories() {
  return mlbbData.categories;
}

export function getHeroByName(name: string) {
  const q = name.trim().toLowerCase();
  return mlbbData.heroes.find((h) => h.name.toLowerCase() === q);
}

export function searchMlbbSkins(query: string, heroFilter = "", limit = 30) {
  const q = query.trim().toLowerCase();
  const hq = heroFilter.trim().toLowerCase();
  const list = mlbbData.skins.filter((s) => {
    if (hq && s.hero.toLowerCase() !== hq) return false;
    if (!q) return true;
    return (
      s.skin.toLowerCase().includes(q) ||
      s.hero.toLowerCase().includes(q) ||
      s.tag.toLowerCase().includes(q) ||
      s.tier.toLowerCase().includes(q)
    );
  });
  return list.slice(0, limit);
}
