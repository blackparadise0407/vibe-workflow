import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vibe Workflow",
  description: "Personal workflow optimization app",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <div className="app-container">
            <nav className="nav" aria-label="Primary navigation">
              <Link className="brand" href="/">Vibe Workflow</Link>
              <div className="nav-links">
                <Link className="nav-link" href="/tasks">Tasks</Link>
                <Link className="nav-link" href="/today">Today</Link>
              </div>
            </nav>
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
