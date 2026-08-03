import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/components/Providers";
import { ToastProvider } from "@/components/ui/Toast";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Docly | AI Research & Documental Intelligence Platform",
  description:
    "SaaS RAG document analysis, citations extraction, presentation synthesis, multi-doc comparison, and AI detection.",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-background text-foreground antialiased selection:bg-primary/30`}>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined') {
                const removeDevOverlay = () => {
                  const portal = document.querySelector('nextjs-portal') || document.getElementById('nextjs-toast-errors-parent');
                  if (portal) portal.remove();
                };
                setInterval(removeDevOverlay, 300);
              }
            `,
          }}
        />
        <Providers>
          <ToastProvider>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <div className="flex flex-1">
                <Sidebar />
                <main className="flex flex-1 flex-col overflow-x-hidden p-6 sm:p-8">
                  <div className="flex-1">{children}</div>
                  <footer className="mt-12 border-t border-border/40 pt-6 text-center text-xs text-muted-foreground/80 font-medium">
                    Developed By: Arpit Mahajan, Mannat Sharma, Devanshu Thakur & Dakshit Arora
                  </footer>
                </main>
              </div>
            </div>
          </ToastProvider>
        </Providers>
      </body>
    </html>
  );
}
