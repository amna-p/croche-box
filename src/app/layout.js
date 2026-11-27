import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  title: "Croche Box — Handcrafted Wool & Artisanal Crochet Boxes",
  description:
    "Tactile simplicity, organic botanical fibers, and heirloom crochet kits for mindful living.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${plusJakarta.variable} h-full antialiased selection:bg-[#F3E7BE] selection:text-[#2C2723]`}
    >
      <body className="min-h-full flex flex-col bg-[#FBF8F1] text-[#2C2723] font-sans">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
