import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const faces: [string, string, string, string?][] = [
  ["Jakarta", "plus-jakarta-sans-latin-500-normal.woff2", "500"],
  ["Jakarta", "plus-jakarta-sans-latin-600-normal.woff2", "600"],
  ["Jakarta", "plus-jakarta-sans-latin-700-normal.woff2", "700"],
  ["Jakarta", "plus-jakarta-sans-latin-800-normal.woff2", "800"],
  ["Jakarta", "plus-jakarta-sans-latin-ext-600-normal.woff2", "600", "U+0100-02AF,U+20A0-20C0"],
  ["Jakarta", "plus-jakarta-sans-latin-ext-700-normal.woff2", "700", "U+0100-02AF,U+20A0-20C0"],
  ["Jakarta", "plus-jakarta-sans-latin-ext-800-normal.woff2", "800", "U+0100-02AF,U+20A0-20C0"],
  ["Roboto", "roboto-latin-400-normal.woff2", "400"],
  ["Roboto", "roboto-latin-500-normal.woff2", "500"],
  ["Roboto", "roboto-latin-700-normal.woff2", "700"],
  ["Roboto", "roboto-latin-ext-400-normal.woff2", "400", "U+0100-02AF,U+20A0-20C0"],
  ["Roboto", "roboto-latin-ext-500-normal.woff2", "500", "U+0100-02AF,U+20A0-20C0"],
  ["Roboto", "roboto-latin-ext-700-normal.woff2", "700", "U+0100-02AF,U+20A0-20C0"],
];

for (const [family, file, weight, unicodeRange] of faces) {
  loadFont({ family, url: staticFile(`fonts/${file}`), weight, ...(unicodeRange ? { unicodeRange } : {}) });
}

export const HEAD = "Jakarta, system-ui, sans-serif";
export const UI = "Roboto, system-ui, sans-serif";
