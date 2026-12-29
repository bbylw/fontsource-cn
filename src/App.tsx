import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { Footer } from "./components/Footer";
import { GlobalSearch, type SearchScope } from "./components/GlobalSearch";
import { Header } from "./components/Header";
import { ScrollProgress } from "./components/ScrollProgress";
import { DocsHomePage } from "./pages/DocsHomePage";
import { DocsPage } from "./pages/DocsPage";
import { FontDetailPage } from "./pages/FontDetailPage";
import { FontsPage } from "./pages/FontsPage";
import { HomePage } from "./pages/HomePage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchScope, setSearchScope] = useState<SearchScope>("all");

  const openSearch = useCallback((scope: SearchScope = "all") => {
    setSearchScope(scope);
    setSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchScope("all");
        setSearchOpen((open) => !open);
      }
    };
    const onOpenEvent = (event: Event) => {
      const custom = event as CustomEvent<{ scope?: SearchScope }>;
      setSearchScope(custom.detail?.scope ?? "all");
      setSearchOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("fontsource:open-search", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("fontsource:open-search", onOpenEvent);
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <ScrollProgress />
      <div className="flex min-h-screen flex-col bg-bg text-ink">
        <Header onOpenSearch={() => openSearch("all")} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/fonts" element={<FontsPage />} />
            <Route path="/fonts/:id" element={<FontDetailPage />} />
            <Route path="/docs" element={<DocsHomePage />} />
            <Route path="/docs/*" element={<DocsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
      {searchOpen ? (
        <GlobalSearch key={searchScope} initialScope={searchScope} onClose={closeSearch} />
      ) : null}
    </BrowserRouter>
  );
}
