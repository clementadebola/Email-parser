import type { Metadata } from "next";
import StyledComponentsRegistry from "./registry";
import "./globals.css";
import Providers from "./provider";

export const metadata: Metadata = {
  title: "Dexa Parser",
  description: "AI Email Parser",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <StyledComponentsRegistry>
           <Providers>{children}</Providers>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}