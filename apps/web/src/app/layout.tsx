import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title:"StreamSphere — Stories without limits", description:"Discover your next favourite story." };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
