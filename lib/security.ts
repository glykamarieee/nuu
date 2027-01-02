/** What the browser may load here, and from where. Anything not listed is refused. */
const policy = (dev: boolean) =>
  [
    "default-src 'self'",
    // Pages are built ahead of time, so they cannot carry a one-time code for inline scripts.
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "media-src 'self' blob:",
    `connect-src 'self' blob:${dev ? " ws:" : ""}`,
    // The map on Visit.
    "frame-src https://www.google.com https://maps.google.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    // The portfolio shows this site inside its Safari window.
    "frame-ancestors 'self' https://glykamarie.com",
  ].join("; ");

/** Sent with every page and file. */
export const securityHeaders = (dev = false) => [
  { key: "Content-Security-Policy", value: policy(dev) },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=()" },
];
