// Words that change with the occasion. group_gifts.occasion stores the label the organizer picked
// ("Birthday", "Wedding", ...) or their own words for "Other".

const KEY: Record<string, string> = {
  birthday: "birthday",
  wedding: "wedding",
  anniversary: "anniversary",
  farewell: "farewell",
  "baby shower": "baby",
  "thank you": "thanks",
  "team gift": "team",
  graduation: "graduation",
  "just because": "just",
};
const keyOf = (occasion: string | null | undefined) => KEY[(occasion ?? "").trim().toLowerCase()] ?? null;

// "...something special for your birthday." Custom occasions keep the organizer's words.
export function occasionPhrase(occasion: string | null | undefined) {
  const k = keyOf(occasion);
  if (!occasion?.trim()) return "";
  switch (k) {
    case "farewell": return " to say goodbye";
    case "baby": return " for the baby on the way";
    case "thanks": return " to say thank you";
    case "team": return ", from your team";
    case "just": return ", just because";
    case null: return ` for ${occasion.trim()}`;
    default: return ` for your ${k}`;
  }
}

// Example text for the card message friends can leave when they chip in.
export function notePlaceholder(occasion: string | null | undefined, together: boolean) {
  const see = together ? " See you there." : "";
  switch (keyOf(occasion)) {
    case "birthday": return `Happy birthday!${see}`;
    case "wedding": return `Congrats, you two!${see}`;
    case "anniversary": return `Happy anniversary!${see}`;
    case "farewell": return `We'll miss you!${see}`;
    case "baby": return "So happy for you both!";
    case "thanks": return `Thank you for everything!${see}`;
    case "team": return `From all of us, well deserved!${see}`;
    case "graduation": return `Congrats, graduate!${see}`;
    default: return `Enjoy it!${see}`;
  }
}
