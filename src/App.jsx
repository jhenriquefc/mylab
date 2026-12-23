import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Componentes Globais
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import FundoCircuito from "./components/FundoCircuito"; 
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
  return (
    <Router>
      <ScrollToTop />
      <ScrollReveal />
      
      <div className="App">
        <FundoCircuito />
        <Header />

        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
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
