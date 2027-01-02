import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { NavEvents } from "@/components/NavEvents";
import { PhotoViewer } from "@/components/PhotoViewer";
import { Reveals } from "@/components/Reveals";
import { SiteChrome } from "@/components/SiteChrome";
import { CursorFX } from "@/components/CursorFX";
import { SmoothScroll } from "@/components/SmoothScroll";
import { site } from "@/data/site";
import { CartProvider } from "@/lib/cart";
import "./globals.css";
import { programmes, runs } from "@/data/programmes";
import { asset, BASE } from "@/lib/base";

// One variable family: the width axis gives the condensed display cut and the normal body cut.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`${BASE}/`, site.url),
  title: {
    default: "Boxing Gym in Lynnwood, Pretoria East | All Saints Boxing",
    template: "%s | All Saints Boxing",
  },
  applicationName: site.shortName,
  // Added to an iPhone home screen it opens full screen, under a see-through status bar (the bar's own top inset
  // keeps the logo and buttons clear of it), with this name under the icon.
  appleWebApp: { capable: true, title: "All Saints", statusBarStyle: "black-translucent" },
};

// The page runs edge to edge, under the notch and the home bar, as an app's screen does: the bars pad themselves
// with the safe-area insets. On Android the keyboard shrinks the layout, so bars pinned to the bottom rise with it.
// Zoom stays on.
export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  colorScheme: "dark",
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

// The menu's Train rows, worked out here on the server so the programmes' data isn't shipped to every page.
const trainRows = [
  { href: "/train/#schedule", label: "Class timetable", image: "real-class" },
  ...programmes.map((p) => ({ href: p.path, label: p.name, image: p.indexImage })),
  { href: "/boxing-classes-pretoria/#runs", label: runs.name, image: runs.indexImage },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-ZA"
      className={archivo.variable}
      // The film grain's address, here so it carries the GitHub Pages prefix (globals.css, body::after).
      style={{ "--grain": `url(${asset("/brand/grain.png")})` } as React.CSSProperties}
      suppressHydrationWarning
    >
      <body>
        <CartProvider>
          <SiteChrome trainRows={trainRows} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          {/* Marks the reveals already on screen so they show with the first paint, not after hydration (globals.css). */}
          <script
            dangerouslySetInnerHTML={{
              __html:
                "(function(){var h=innerHeight;document.querySelectorAll('[data-reveal]').forEach(function(e){var r=e.getBoundingClientRect();if(r.top<h&&r.bottom>0)e.setAttribute('data-shown','')})})()",
            }}
          />
          <Footer />
          <CartDrawer />
          <Reveals />
          <SmoothScroll />
          <NavEvents />
          <PhotoViewer />
          <CursorFX />
        </CartProvider>
      </body>
    </html>
  );
}
