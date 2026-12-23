/** Every cafe fact the site uses. Edit here and the whole site updates. */
export const cafe = {
  name: "NÚU Cafe",
  tagline: "Come for coffee, stay for the calm",
  /**
   * "concept": labelled as a design concept, hidden from search engines, and
   * orders and forms stay on the visitor's own device.
   * Orders and forms need a real delivery channel before this becomes "official".
   */
  mode: "concept" as "concept" | "official",
  url: process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000",
  street: "Kalikasan District, Soong Dos Road",
  area: "Mactan, Lapu-Lapu City, Cebu",
  phone: "0956 785 4602",
  phoneLink: "tel:+639567854602",
  email: "nuucafe.ph@gmail.com",
  messenger: "NUU CAFE",
  directions:
    "https://www.google.com/maps/dir/?api=1&destination=NUU+Cafe+Soong+Dos+Road+Mactan+Lapu-Lapu+City+Cebu",
  mapEmbed:
    "https://www.google.com/maps?q=NUU+Cafe,+Soong+Dos+Road,+Mactan,+Lapu-Lapu+City,+Cebu&z=16&output=embed",
};
export const fullAddress = `${cafe.street}, ${cafe.area}`;
export const isConcept = cafe.mode === "concept";
