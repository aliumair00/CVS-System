import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "CSV System | Premium Data Management",
  description: "Modern CSV upload and product management system",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground" suppressHydrationWarning>
        {/* Navigation Bar */}
        <header className="glass sticky top-0 z-50 w-full transition-all duration-300">
          <nav className="mx-auto flex max-w-7xl items-center justify-between p-4 px-6 md:px-8">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold shadow-lg shadow-primary-500/20">
                C
              </div>
              <span className="text-xl font-bold tracking-tight text-foreground">
                CSV<span className="text-primary-600">System</span>
              </span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <Link href="/" className="text-sm font-medium transition-colors hover:text-primary-600">
                Upload
              </Link>
              <Link href="/files" className="text-sm font-medium transition-colors hover:text-primary-600">
                Files
              </Link>
              <Link href="/products" className="text-sm font-medium transition-colors hover:text-primary-600">
                Products
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <button className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white shadow-md transition-all hover:bg-primary-700 hover:shadow-lg active:scale-95">
                Get Started
              </button>
            </div>
          </nav>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-200/50 dark:border-slate-800/50 bg-surface dark:bg-slate-950 px-6 py-12 md:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">CSV System</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                © 2024 CSV System. Built with premium design standards.
              </p>
              <div className="flex gap-6">
                <a href="#" className="text-sm text-gray-500 hover:text-primary-600 transition-colors">Documentation</a>
                <a href="#" className="text-sm text-gray-500 hover:text-primary-600 transition-colors">Support</a>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

