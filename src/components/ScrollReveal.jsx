import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollReveal() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observed = new Set();

    document.documentElement.classList.add("reveal-enabled");

    const observer = !reduceMotion && "IntersectionObserver" in window
      ? new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
          observed.delete(entry.target);
        });
      },
      {
        rootMargin: "0px 0px 16% 0px",
        threshold: 0.04,
      },
    )
      : null;

    const register = (element) => {
      if (!(element instanceof HTMLElement) || observed.has(element)) return;
      if (reduceMotion || !observer) {
        element.classList.add("is-revealed");
        return;
      }

      const bounds = element.getBoundingClientRect();
      if (bounds.top <= window.innerHeight * 1.16 && bounds.bottom >= 0) {
        element.classList.add("is-revealed");
        return;
      }

      observed.add(element);
      observer.observe(element);
    };

    const scan = (root) => {
      if (!(root instanceof Element)) return;
      if (root.matches("[data-reveal]")) register(root);
      root.querySelectorAll("[data-reveal]").forEach(register);
    };

    scan(document.documentElement);

    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach(scan);
      });
    });

    mutationObserver.observe(document.getElementById("root"), {
      childList: true,
      subtree: true,
    });

    return () => {
      observer?.disconnect();
      mutationObserver.disconnect();
    };
  }, [pathname]);

  return null;
}
