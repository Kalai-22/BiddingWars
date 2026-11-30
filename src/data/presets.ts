import { AuctionPlayer, PLAYERS } from "./players";

export interface PlayerPreset {
  id: string;
  name: string;
  description: string;
  category: "official" | "custom";
  playerNames: string[];
  players?: AuctionPlayer[];
}

export const BUILT_IN_PRESETS: PlayerPreset[] = [
  {
    id: "default_2026",
    name: "Default Mega Auction 2026",
    description: "Full official auction pool with all 269 players and 10 sets",
    category: "official",
    playerNames: PLAYERS.map((p) => p.name),
  },
];

const CUSTOM_PRESETS_KEY = "bidding_wars_custom_presets_v1";

export function getCustomPresets(): PlayerPreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveCustomPreset(
  name: string,
  description: string,
  players: AuctionPlayer[] | string[]
): PlayerPreset {
  const id = `custom_${Date.now()}`;
  const isObjectList = players.length > 0 && typeof players[0] !== "string";
  const playerObjects = isObjectList ? (players as AuctionPlayer[]) : undefined;
  const playerNames = isObjectList
    ? (players as AuctionPlayer[]).map((p) => p.name)
    : (players as string[]);

  const newPreset: PlayerPreset = {
    id,
    name,
    description: description || `Custom pool with ${playerNames.length} players`,
    category: "custom",
    playerNames,
    players: playerObjects,
  };
  if (typeof window !== "undefined") {
    const existing = getCustomPresets();
    const updated = [newPreset, ...existing];
    localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(updated));
  }
  return newPreset;
}

export function deleteCustomPreset(id: string): void {
  if (typeof window === "undefined") return;
  const existing = getCustomPresets();
  const updated = existing.filter((p) => p.id !== id);
  localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(updated));
}
