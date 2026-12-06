export interface TournamentPhoto {
  url: string;
  kind: "winner" | "runner-up" | "organizer" | "batch" | "moment";
  batchYear: number | null;
  caption: string;
}
export const photoKinds = {
  winner: "Champions",
  "runner-up": "Runners-up",
  organizer: "Organizer batch",
  batch: "Batch team",
  moment: "Tournament moment",
} as const;
