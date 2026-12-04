import "./globals.css";

export const metadata = {
  title: "Use It Up – Dinner ideas from what's in your fridge",
  description:
    "For college students cooking for themselves: snap your fridge, get recipes that use up what's about to expire.",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🥕</text></svg>",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
