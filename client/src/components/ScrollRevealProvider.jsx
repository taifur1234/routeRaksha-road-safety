import { useLayoutEffect } from "react";

function ScrollRevealProvider({ children, watchKey }) {
  useLayoutEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("enter-view");
        observer.unobserve(entry.target);
      }
    });

    const elements = document.querySelectorAll(
      "main:not(.auth-page) > section:not(:first-child, .tasks), .tasks > a, .site-footer .footer-grid > *",
    );
    elements.forEach((element) => {
      element.classList.remove("enter-view");
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, [watchKey]);

  return children;
}

export default ScrollRevealProvider;
