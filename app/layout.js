import "../globals.css";
import Navigation from "../components/Navigation";
import { CartProvider } from "../lib/cart";

export const metadata = {
  title: "PrintCycleWorks - Custom 3D Printed Art",
  description:
    "Transform your photos into stunning multi-layered 3D printed artwork",
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Navigation />
          <main className="page-content">{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}
