export const signatureEvents = {
  "night-tournament": {
    title: "Night Tournament",
    eyebrow: "Under the lights",
    description:
      "Batch pride, friendly rivalry, and the energy of a game under the lights. Follow the latest tournament news from our alumni community.",
  },
  reunion: {
    title: "Reunion",
    eyebrow: "Coming soon",
    description:
      "Familiar faces and stories picked up right where they left off. Our next reunion is coming soon. A homecoming for every batch, with more memories to make.",
  },
  iftar: {
    title: "Iftar",
    eyebrow: "At the same table",
    description:
      "A shared table during Ramadan. Join our alumni community for iftar, conversation, and the friendships that keep us close.",
  },
} as const;
export type SignatureEventSlug = keyof typeof signatureEvents;
