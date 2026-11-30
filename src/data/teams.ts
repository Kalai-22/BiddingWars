export interface Team {
  id: string;
  name: string;
  color: string;
  purse: number;        // remaining in Lakhs
  initialPurse: number;
  squad: SoldEntry[];
  overseas: number;
  rtmUsed?: number;
}

export interface SoldEntry {
  playerName: string;
  amount: number; // Lakhs
  role: string;
  overseas: boolean;
  isRtm?: boolean;
  isRetained?: boolean;
}

export const TEAMS_TEMPLATE: Omit<Team, "purse" | "squad" | "overseas" | "initialPurse">[] = [
  { id: "CSK",  name: "Chennai Super Kings",         color: "#f5c542" },
  { id: "MI",   name: "Mumbai Indians",              color: "#004ba0" },
  { id: "RCB",  name: "Royal Challengers Bengaluru", color: "#cc0000" },
  { id: "KKR",  name: "Kolkata Knight Riders",       color: "#3a225d" },
  { id: "DC",   name: "Delhi Capitals",              color: "#0057a8" },
  { id: "PBKS", name: "Punjab Kings",                color: "#e43c35" },
  { id: "RR",   name: "Rajasthan Royals",            color: "#e91e8c" },
  { id: "SRH",  name: "Sunrisers Hyderabad",         color: "#f26522" },
  { id: "GT",   name: "Gujarat Titans",              color: "#1b4d8c" },
  { id: "LSG",  name: "Lucknow Super Giants",        color: "#a4c639" },
];

export function buildTeams(initialPurseCr: number): Team[] {
  const purseLakhs = initialPurseCr * 100;
  return TEAMS_TEMPLATE.map(t => ({
    ...t,
    purse: purseLakhs,
    initialPurse: purseLakhs,
    squad: [],
    overseas: 0,
    rtmUsed: 0,
  }));
}

export const TEAM_LOGO_MAP: Record<string, string> = {
  CSK:  "Original Chennai Super Fun Logo PNG - SVG File Download Free Download.png",
  MI:   "Original Mumbai Indians PNG-SVG File Download Free Download.png",
  RCB:  "rcb-logo-png_seeklogo-531612.png",
  KKR:  "Original Kolkata Knight Riders PNG-SVG File Download Free Download.png",
  DC:   "delhi-capitals.png",
  PBKS: "Original Punjab Kings PNG-SVG File Download Free Download.png",
  RR:   "Original Rajasthan Royals Logo PNG-SVG File Download Free Download.png",
  SRH:  "Original Sunrisers Hyderabad PNG-SVG File Download Free Download.png",
  GT:   "Original Gujarat Titans Logo PNG-SVG File Download Free Download.png",
  LSG:  "Original Lucknow Super Giants PNG-SVG File Download Free Download.png",
};
