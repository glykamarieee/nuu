import { cafe, fullAddress, isConcept } from "./cafe.ts";

/** Used by the FAQ page and the chat helper. `words` are what people might type. */
export type Faq = { id: string; q: string; a: string; words: string[]; link?: { label: string; href: string }; chatOnly?: boolean };
export const faqs: Faq[] = [
  { id: "hours", q: "What time are you open?", a: "Every day, 8AM to 12AM. Last orders are at 11PM.",
    words: ["open", "hours", "time", "close", "closing", "today", "schedule", "oras", "bukas", "abli", "sirado", "sarado", "kanus-a", "last order"] },
  { id: "where", q: "Where is the cafe?", a: `${fullAddress}.`,
    words: ["where", "location", "address", "map", "directions", "saan", "asa", "dapit", "lugar", "nasaan"], link: { label: "Get directions", href: cafe.directions } },
  { id: "order", q: "How do I order from this site?",
    a: isConcept
      ? "Open the menu, tap Add, then choose a pickup time. This is a design concept, so your order stays on your device and isn't sent to the cafe."
      : "Open the menu, tap Add, then choose a pickup time. Your order is confirmed once the cafe replies.",
    words: ["order", "pickup", "pick up", "takeout", "take out", "mag-order", "umorder", "palit", "bili"], link: { label: "Open the menu", href: "/menu" } },
  { id: "special", q: "When are pastries on sale?", a: "All pastries are 30% off every weekday from 9PM to 10PM.",
    words: ["sale", "discount", "promo", "special", "off", "30", "barato", "mura"] },
  { id: "pets", q: "Can I bring my pet?", a: "Yes, if they stay in a carrier, bag or stroller while inside, with you watching them at all times.",
    words: ["pet", "pets", "dog", "cat", "aso", "iro", "pusa", "iring"] },
  { id: "teapot", q: "Can I take a tea pot to go?", a: "Pots for two are dine-in only. For takeout, order the 12oz cup.", words: ["pot", "teapot"] },
  { id: "pasta", q: "Can I swap the fried side with my pasta?", a: "Yes. Choose bread instead when you add the pasta, or tell the staff.",
    words: ["ukoy", "puto", "bread", "side", "swap"] },
  { id: "contact", q: "How do I reach the cafe?", a: `Call ${cafe.phone}, email ${cafe.email}, or message ${cafe.messenger} on Messenger.`,
    words: ["contact", "call", "phone", "number", "email", "messenger", "tawag", "message"], link: { label: "Call the cafe", href: cafe.phoneLink } },
  { id: "allergy", chatOnly: true, q: "Allergies", a: "Please ask the staff before ordering. I can't confirm ingredients or allergens.",
    words: ["allergy", "allergies", "allergic", "allergen", "gluten", "nuts", "dairy", "halal", "vegan", "vegetarian", "ingredients"], link: { label: "Call the cafe", href: cafe.phoneLink } },
  { id: "menu", chatOnly: true, q: "Menu", a: "Brunch, sandwiches, pastas, salads and 45 drinks. Type a dish and I'll find its price.",
    words: ["menu", "food", "eat", "drinks", "pagkain", "pagkaon", "kaon", "inumin", "ilimnon"], link: { label: "See the menu", href: "/menu" } },
];
