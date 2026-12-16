import "./globals.css";
import Header from "../components/Header.js";

export const metadata = {
  title: "ShopEasy - Online Shopping Website",
  description: "Demo online shopping website used for software testing",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
