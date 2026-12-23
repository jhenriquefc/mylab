import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Componentes Globais
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";

import ScrollToTop from "./components/ScrollToTop";
import ScrollReveal from "./components/ScrollReveal";

import Home from "./pages/Home";

const ContactPage = lazy(() => import("./pages/ContactPage"));
const About = lazy(() => import("./pages/About"));
const Projects = lazy(() => import("./pages/Projects"));
const ProjectAssistant = lazy(() => import("./components/ProjectAssistant/ProjectAssistant"));

import "./App.css";

function RouteFallback() {
  return (
    <main className="route-loading" aria-label="Carregando página">
      <span />
    </main>
  );
}

function DeferredAssistant() {
  const [isReady, setIsReady] = useState(false);
  const [openRequest, setOpenRequest] = useState(0);

  useEffect(() => {
    const openAssistant = () => {
      setIsReady(true);
      setOpenRequest((current) => current + 1);
    };
    window.addEventListener("nexo:open", openAssistant);
    return () => window.removeEventListener("nexo:open", openAssistant);
  }, []);

  useEffect(() => {
    const schedule = window.requestIdleCallback || ((callback) => window.setTimeout(callback, 900));
    const cancel = window.cancelIdleCallback || window.clearTimeout;
    const task = schedule(() => setIsReady(true), { timeout: 1800 });
    return () => cancel(task);
  }, []);

  if (!isReady) return null;

  return (
    <Suspense fallback={null}>
      <ProjectAssistant openRequest={openRequest} />
    </Suspense>
  );
}

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("nucleo-theme") === "light" ? "light" : "dark");
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("nucleo-theme", theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#141718' : '#f6f5f0');
  }, [theme]);
  function toggleTheme(event) {
    const next = theme === "dark" ? "light" : "dark";
    const change = () => flushSync(() => setTheme(next));
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(next);
      return;
    }
    const { x, y, width, height } = event.currentTarget.getBoundingClientRect();
    const cx = x + width / 2;
    const cy = y + height / 2;
    const radius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    const transition = document.startViewTransition(change);
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${radius}px at ${cx}px ${cy}px)`] },
        { duration: 650, easing: "cubic-bezier(.22,.75,.25,1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => {});
  }
  return (
    <Router>
      <ScrollToTop />
      <ScrollReveal />

      <div className="App">
        <Header theme={theme} onToggleTheme={toggleTheme} />

        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home theme={theme} />} />
            <Route path="/contato" element={<ContactPage />} />
            <Route path="/sobre" element={<About />} />
            <Route path="/projetos" element={<Projects />} />
          </Routes>
        </Suspense>
        <DeferredAssistant />
        <Footer />
      </div>
    </Router>
  );
}

export default App;
