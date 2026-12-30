export const metadata = { title: "Mail letters from Next.js" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body style={{ font: "16px/1.5 system-ui", maxWidth: 560, margin: "3rem auto", padding: "0 1rem" }}>{children}</body></html>;
}
