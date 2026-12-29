import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { Footer } from "./components/Footer";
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
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ScrollProgress />
      <div className="flex min-h-screen flex-col bg-bg text-ink">
        <Header />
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
    </BrowserRouter>
  );
}
