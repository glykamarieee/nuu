/**
 * The full menu. Prices are in pesos.
 * soldOut: true hides the Add button. isNew: true shows a small "New" mark.
 */
export type Variant = { label: string; price: number; dineInOnly?: boolean };
export type Item = {
  id: string; name: string; desc?: string; variants: Variant[];
  choices?: string[]; photo?: string; soldOut?: boolean; isNew?: boolean;
};
export type Category = { id: string; name: string; group: "food" | "drinks"; note?: string; items: Item[] };

const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const one = (name: string, price: number, desc?: string, more: Partial<Item> = {}): Item => ({
  id: slug(name), name, desc, variants: [{ label: "", price }], ...more });
const iced = (name: string, price: number, desc?: string, more: Partial<Item> = {}): Item => ({
  id: slug(name), name, desc, variants: [{ label: "Iced", price }], ...more });
const hot = (name: string, price: number, desc?: string): Item => ({
  id: slug(name), name, desc, variants: [{ label: "Hot", price }] });
const both = (name: string, i: number, h: number, desc?: string): Item => ({
  id: slug(name), name, desc, variants: [{ label: "Iced", price: i }, { label: "Hot", price: h }] });
const tea = (name: string, cup: number, pot: number, desc?: string, more: Partial<Item> = {}): Item => ({
  id: slug(name), name, desc,
  variants: [{ label: "Hot cup", price: cup }, { label: "Pot for two", price: pot, dineInOnly: true }], ...more });
const side = { choices: ["With the fried side", "With bread instead"] };

export const menu: Category[] = [
  { id: "brunch", name: "Brunch & eggs Benedict", group: "food", note: "Served with mixed lettuce", items: [
    one("Mushroom Open Toast", 400, "Sautéed savory mushrooms over sourdough with cream cheese, microgreens and garlic mayo", { photo: "mushroom" }),
    one("Classic Bruschetta Open Toast", 430, "Toasted sourdough with rich cream cheese, olive oil drizzled tomatoes and fried basil"),
    one("Bacon Eggs Benedict", 450, "Artisanal sourdough, crispy bacon, velvety hollandaise, poached eggs and cream cheese"),
    one("Salmon Eggs Benedict", 590, "Toasted sourdough, sliced salmon, poached eggs, rich hollandaise, cream cheese and herbs"),
  ]},
  { id: "sandwiches", name: "Sandwiches", group: "food", note: "Served with mixed lettuce", items: [
    one("Classic Club Sandwich", 390, "Three toasted layers with ham, bacon, cheddar, crisp lettuce and Kewpie mayonnaise"),
    one("The Garden BLT", 400, "Crispy bacon, fresh tomatoes, Lola Rosa lettuce and Kewpie mayo on toasted slices"),
    one("Chicken Sunrise Sandwich", 400, "Grilled chicken breast, fried egg, fresh tomato and Japanese mayo between thick bread"),
    one("Golden Cheese & Ham Toastie", 430, "Cooked ham, melted cheddar and mozzarella, served with potato wedges"),
    one("Shrimp Royale Burger", 430, "Juicy shrimp patty with garlic, red onion, jalapeños and special sauce on a soft toasted bun", { photo: "burger" }),
  ]},
  { id: "pasta", name: "Artisanal pastas", group: "food", note: "If the fried side is unavailable, bread may be served instead", items: [
    one("Chicken Alfredo Pasta with Puto Cheese", 470, "Creamy spaghetti with tender chicken breast and parmesan", side),
    one("Herb-infused Pesto Pasta with Ukoy", 480, "Spaghetti in fresh basil pesto with almonds, extra virgin olive oil and aged parmesan", side),
    one("Shrimp Aglio e Olio Pasta with Ukoy", 570, "Spaghetti with premium large shrimp, garlic, extra virgin olive oil, siling labuyo and parsley", side),
    one("Tomato Meatball Bolognese Pasta with Puto Cheese", 580, "Hearty fettuccine with house-made meatball skewers, rich tomato sauce and butter herbs", side),
    one("Truffle Mushroom Cream Pasta with Ukoy", 590, "Fettuccine in rich truffle cream with sautéed shiitake, crisp bacon and parmesan", side),
  ]},
  { id: "salads", name: "Salads & cold kitchen", group: "food", items: [
    one("Feta Melon Garden", 350, "Chilled seedless watermelon, premium feta, candied nuts and citrus honey vinaigrette"),
    one("Seasonal Garden Egg Salad", 360, "Topped with mango or avocado, depending on the season", { photo: "salad" }),
    one("Chicken Harvest Bowl", 380, "Protein-rich grilled chicken with fresh greens and vegetables"),
    one("Atlantic Salmon Garden", 580, "Seared salmon on mixed lettuces with pickled red onions, green bell peppers and Japanese cucumber"),
  ]},
  { id: "coffee", name: "Nuu coffee", group: "drinks", note: "Iced 16oz, hot 12oz. The cafe will confirm which beans are available", items: [
    { id: "espresso", name: "Espresso", desc: "Hot only, with your choice of bean", variants: [
      { label: "Nuu bean", price: 110 }, { label: "Mount Apo", price: 120 }, { label: "Benguet", price: 140 }]},
    { id: "americano", name: "Americano", desc: "With your choice of bean", variants: [
      { label: "Nuu bean, iced", price: 150 }, { label: "Nuu bean, hot", price: 140 },
      { label: "Mount Apo, iced", price: 160 }, { label: "Mount Apo, hot", price: 140 },
      { label: "Benguet, iced", price: 180 }, { label: "Benguet, hot", price: 170 }]},
    hot("Cappuccino", 200, "Rich coffee with a cloud-like finish"),
    both("Caramel Macchiato", 220, 210, "A café classic with a delightful twist"),
    both("Caffe Mocha", 220, 210),
  ]},
  { id: "latte", name: "Nuu latte", group: "drinks", note: "Iced 16oz, hot 12oz", items: [
    both("Cafe Latte", 180, 170, "Smooth espresso with creamy steamed milk"),
    iced("Chocolate Latte", 190, "Rich chocolate with smooth, creamy milk"),
    iced("Strawberry Latte", 190, "Sweet strawberry with creamy milk"),
    iced("Ube Latte", 200, "Creamy ube with smooth milk"),
    iced("Coconut Latte", 200, "Creamy milk with a smooth coconut flavor"),
    both("Spanish Cafe Latte", 210, 200, "Rich espresso with milk and sweet condensed milk"),
  ]},
  { id: "matcha", name: "Matcha", group: "drinks", note: "Iced only", items: [
    iced("Premium Matcha Latte", 240, "Rich, smooth premium matcha with creamy milk", { photo: "matcha" }),
    iced("Dirty Matcha Latte", 250, "Premium matcha with bold espresso"),
    iced("Matcha Strawberry Latte", 250, "Velvety premium matcha with sweet strawberry"),
    iced("Matcha Mango Latte", 250, "Smooth premium matcha with tropical mango"),
  ]},
  { id: "frappe", name: "Frappe", group: "drinks", note: "Iced 16oz, with whipped cream", items: [
    iced("Java Chip Frappe", 220, "Coffee based, blended and topped with chocolate chip"),
    iced("Cookies & Cream Frappe", 220, "Creamy cookie frappe with Oreo crumbs"),
    iced("Matcha Frappe", 220, "Frosty matcha with a creamy finish"),
    iced("Dark Chocolate Frappe", 220, "Dark chocolate and milk blended with ice"),
  ]},
  { id: "ade", name: "Fruit ade", group: "drinks", note: "Iced 16oz", items: [
    iced("Citron Ade", 180, "Fresh citron with a light sparkle"),
    iced("Grapefruit Ade", 180),
    iced("Green Grape Ade", 180, "Fresh green grape with a fizzy twist"),
    iced("Quince Ade", 190),
    iced("Passion Fruit Ade", 190, "Juicy passion fruit with a sparkling twist"),
    iced("Tamarind & Palm Ade", 190, "Bold tamarind balanced with palm sugar"),
    iced("Pink Guava Ade", 190, "A tropical burst of pink guava with refreshing fizz"),
    iced("Lemon Ade", 200, "Classic lemon with a refreshing fizz"),
    iced("Mandarin & Jasmine Ade", 220, "A sparkling blend of mandarin and jasmine"),
    iced("Berry & Hibiscus Ade", 220),
  ]},
  { id: "tea", name: "Fruit tea", group: "drinks", note: "Hot only. Cup 12oz, pot 20oz. Pots are for dine-in", items: [
    tea("Citron Tea", 160, 280, "Warm, sweet and fragrant", { photo: "tea" }),
    tea("Quince Tea", 160, 280, "Delicate, with a fruity aroma"),
    tea("Lemon Tea", 170, 290, "Bright and refreshing"),
    tea("Tamarind & Palm Tea", 180, 300, "Tamarind and palm sugar in a soothing tea"),
    tea("Pink Guava Tea", 180, 300),
    tea("Mandarin & Jasmine Tea", 200, 320, "Mandarin with delicate jasmine tea"),
    tea("Berry & Hibiscus Tea", 200, 320, "Fruity berry and refreshing hibiscus"),
  ]},
  { id: "smoothie", name: "Yogurt smoothie", group: "drinks", note: "Iced 16oz", items: [
    iced("Blueberry Yogurt Smoothie", 200, "Plump blueberries with creamy yogurt and milk"),
    iced("Kiwi Yogurt Smoothie", 200, "Fresh kiwi and creamy yogurt"),
    iced("Strawberry Yogurt Smoothie", 200, "Sweet strawberries with creamy yogurt"),
    iced("Mango Yogurt Smoothie", 200, "Rich mango and yogurt"),
  ]},
  { id: "shake", name: "Tropical shake", group: "drinks", note: "Iced 16oz", items: [
    iced("Coconut Shake", 190, "Creamy milk with a smooth coconut flavor"),
    iced("Strawberry Shake", 190, "Creamy blend with real fruit and purée"),
    iced("Blueberry Shake", 190, "Creamy blend with real fruit and purée"),
    iced("Mango Shake", 190, "Creamy blend with real fruit and purée"),
    iced("Coco Mango Shake", 240, "Creamy coconut milk with real mango"),
  ]},
];

export const allItems = menu.flatMap((c) => c.items.map((i) => ({ ...i, category: c.id, group: c.group })));
export type FullItem = (typeof allItems)[number];

/** One easy suggestion after adding something. */
export const pairing: Record<string, string> = {
  brunch: "cafe-latte", sandwiches: "lemon-ade", pasta: "citron-ade", salads: "green-grape-ade",
  coffee: "mushroom-open-toast", latte: "classic-club-sandwich", matcha: "feta-melon-garden",
  frappe: "golden-cheese-ham-toastie", ade: "shrimp-royale-burger", tea: "classic-bruschetta-open-toast",
  smoothie: "chicken-harvest-bowl", shake: "the-garden-blt",
};
