import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const HTML_SOURCE = "C:\\Users\\Ihsan\\Downloads\\IMANNNXML-Hero-FullHD.html";
const HERO_OUT_DIR = path.join(ROOT, "public", "images", "heroes");
const DATA_OUT_FILE = path.join(ROOT, "src", "data", "mlbb-data.json");

function extractImagesFromHtml() {
  if (!fs.existsSync(HTML_SOURCE)) {
    console.warn("HTML source not found at", HTML_SOURCE);
    return;
  }
  fs.mkdirSync(HERO_OUT_DIR, { recursive: true });
  const html = fs.readFileSync(HTML_SOURCE, "utf8");

  const heroRegex = /\[data-hero="([a-z]+)"\]\{--scene:url\("data:image\/webp;base64,([A-Za-z0-9+/=]+)"\)/g;
  let match;
  while ((match = heroRegex.exec(html)) !== null) {
    const [, hero, b64] = match;
    const outPath = path.join(HERO_OUT_DIR, `${hero}.webp`);
    fs.writeFileSync(outPath, Buffer.from(b64, "base64"));
    console.log("Extracted hero:", hero, "->", outPath);
  }

  const artMatch = html.match(/\.art\{aspect-ratio:1;background-image:url\("data:image\/webp;base64,([A-Za-z0-9+/=]+)"\)/);
  if (artMatch) {
    const outPath = path.join(HERO_OUT_DIR, "tools-sprite.webp");
    fs.writeFileSync(outPath, Buffer.from(artMatch[1], "base64"));
    console.log("Extracted tools sprite ->", outPath);
  }
}

function parseFandomLuaTable(luaText) {
  // Parse Module:Skin/data Lua structure per hero block
  const heroes = [];
  const heroSplitRegex = /\n\s*\["([^"]+)"\]\s*=\s*\{\s*\n\s*\["skins"\]\s*=\s*\{/g;
  const matches = [...luaText.matchAll(heroSplitRegex)];

  for (let i = 0; i < matches.length; i++) {
    const heroName = matches[i][1];
    const startIdx = matches[i].index + matches[i][0].length;
    const endIdx = i + 1 < matches.length ? matches[i + 1].index : luaText.length;
    const block = luaText.slice(startIdx, endIdx);

    const skins = [];
    // Each skin entry inside ["skins"] = { ... }
    const skinEntryRegex = /\["([^"]+)"\]\s*=\s*\{([\s\S]*?)\n\s{12}\}/g;
    let sMatch;
    while ((sMatch = skinEntryRegex.exec(block)) !== null) {
      const skinBody = sMatch[2];
      const nameM = skinBody.match(/\["name"\]\s*=\s*"([^"]*)"/);
      const tierM = skinBody.match(/\["tier"\]\s*=\s*"([^"]*)"/);
      const tagM = skinBody.match(/\["tag"\]\s*=\s*"([^"]*)"/);
      const releaseM = skinBody.match(/\["release"\]\s*=\s*"([^"]*)"/);
      const availM = skinBody.match(/\["availability"\]\s*=\s*"([^"]*)"/);

      const name = nameM ? nameM[1].trim() : "";
      if (!name) continue;

      const tier = (tierM ? tierM[1] : "").trim();
      const tag = (tagM ? tagM[1] : "").trim();
      skins.push({
        name,
        tier: tier || (sMatch[1].endsWith("1") ? "Default" : "Basic"),
        tag,
        release: releaseM ? releaseM[1].trim() : "",
        availability: availM ? availM[1].trim() : "",
      });
    }

    if (skins.length > 0) {
      heroes.push({ name: heroName, skins });
    }
  }
  return heroes;
}

async function buildMlbbCatalogData() {
  fs.mkdirSync(path.dirname(DATA_OUT_FILE), { recursive: true });

  console.log("Fetching MLBB Fandom Module:Skin/data and p3hndrx hero-meta...");
  const [skinRes, heroMetaRes] = await Promise.all([
    fetch("https://mobile-legends.fandom.com/api.php?action=query&prop=revisions&rvprop=content&titles=Module%3ASkin%2Fdata&format=json"),
    fetch("https://raw.githubusercontent.com/p3hndrx/MLBB-API/main/v1/hero-meta-final.json"),
  ]);

  const skinJson = await skinRes.json();
  const pages = Object.values(skinJson.query.pages);
  const luaText = pages[0]?.revisions?.[0]?.["*"] || "";
  const parsedHeroes = parseFandomLuaTable(luaText);

  const heroMetaJson = await heroMetaRes.json();
  const metaMap = new Map();
  for (const h of heroMetaJson.data || []) {
    if (!h.hero_name || h.hero_name === "None") continue;
    metaMap.set(h.hero_name.toLowerCase(), {
      class: h.class || "",
      laning: Array.isArray(h.laning) ? h.laning : [],
      portrait: h.portrait && h.portrait !== "null" ? h.portrait : "",
    });
  }

  const tierSet = new Set();
  const tagSet = new Set();
  const allSkins = [];

  const mergedHeroes = parsedHeroes.map((h) => {
    const meta = metaMap.get(h.name.toLowerCase()) || {};
    const nonDefaultSkins = h.skins.filter(
      (s, idx) => !(idx === 0 && (!s.tier || s.tier === "Default"))
    );

    for (const s of nonDefaultSkins) {
      if (s.tier) tierSet.add(s.tier);
      if (s.tag) tagSet.add(s.tag);
      allSkins.push({
        id: `${h.name} - ${s.name}`,
        hero: h.name,
        skin: s.name,
        tier: s.tier || "Basic",
        tag: s.tag || "",
      });
    }

    return {
      name: h.name,
      role: meta.class || "",
      lanes: meta.laning || [],
      portrait: meta.portrait || "",
      skins: nonDefaultSkins.map((s) => ({
        name: s.name,
        tier: s.tier || "Basic",
        tag: s.tag || "",
      })),
    };
  });

  // Add any heroes from heroMeta missing in skin data
  const seen = new Set(mergedHeroes.map((h) => h.name.toLowerCase()));
  for (const [key, meta] of metaMap.entries()) {
    if (!seen.has(key)) {
      const original = (heroMetaJson.data || []).find(
        (x) => x.hero_name?.toLowerCase() === key
      );
      if (original) {
        mergedHeroes.push({
          name: original.hero_name,
          role: meta.class || "",
          lanes: meta.laning || [],
          portrait: meta.portrait || "",
          skins: [],
        });
      }
    }
  }

  mergedHeroes.sort((a, b) => a.name.localeCompare(b.name));

  // Curated popular MLBB skin series/categories so filter chips & tags stay consistent
  const curatedCategories = [
    "Legend",
    "Collector",
    "The Aspirants",
    "KOF",
    "Jujutsu Kaisen",
    "Attack on Titan",
    "Hunter x Hunter",
    "Naruto",
    "Star Wars",
    "Transformers",
    "Kung Fu Panda",
    "Sanrio Characters",
    "Ducati",
    "The Exorcists",
    "Neobeasts",
    "Beyond the Clouds",
    "Abyss",
    "M-World",
    "11.11",
    "S.T.U.N.",
    "SPARKLE",
    "Zenith",
    "Prime",
    "M-Series",
    "Annual Starlight",
    "Starlight",
    "Luckybox",
    "Lightborn",
    "Dragon Tamer",
    "S.A.B.E.R.",
    "V.E.N.O.M.",
    "Blazing Bounties",
    "Zodiac",
    "Epic",
    "Special",
    "Elite",
    "Basic",
  ];

  const payload = {
    generatedAt: new Date().toISOString(),
    heroCount: mergedHeroes.length,
    skinCount: allSkins.length,
    categories: curatedCategories,
    detectedTiers: [...tierSet].sort(),
    detectedTags: [...tagSet].sort(),
    heroes: mergedHeroes,
    skins: allSkins,
  };

  fs.writeFileSync(DATA_OUT_FILE, JSON.stringify(payload, null, 2));
  console.log(
    `Saved MLBB dataset: ${mergedHeroes.length} heroes, ${allSkins.length} skins -> ${DATA_OUT_FILE}`
  );
}

extractImagesFromHtml();
await buildMlbbCatalogData();
