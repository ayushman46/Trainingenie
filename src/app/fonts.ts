import { Inter_Tight, Reddit_Mono } from "next/font/google";

// The site's typeface: Inter Tight, a neo-grotesque in the Helvetica tradition drawn for tight
// setting, used for display and text alike. Display sizes are set at regular weight with tight
// tracking (see the type utilities in globals.css). Variable and self-hosted by next/font, so the
// production CSP (font-src 'self') holds.
export const sans = Inter_Tight({ subsets: ["latin"], display: "swap", variable: "--font-inter-tight" });

// The mono face for labels, numbers and small meta lines (Supply UI's --ui-font-mono).
export const mono = Reddit_Mono({ subsets: ["latin"], display: "swap", variable: "--font-reddit-mono" });
