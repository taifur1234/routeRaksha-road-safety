import { ArrowUp } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function backToTop() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelector(".rr-nav a")?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
}

export default function Footer() {
  const { isLoggedIn } = useAuth();
  const groups = [
    ["On the road", [["Plan a route", "/plan-route"], ["Report a hazard", "/report-accident"], ["Report history", "/report-history"]]],
    ["Community", [["Leaderboard", "/leaderboard"], ["About us", "/about"], ["Contact us", "/contact"]]],
    ["Account", isLoggedIn
      ? [["My profile", "/profile"], ["Notifications", "/notifications"]]
      : [["Log in", "/login"], ["Create account", "/signup"]]],
  ];

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-intro">
            <Link className="brand" to="/">
              <img className="brand-mark" src="/favicon.svg" width="42" height="42" alt="" />
              RouteRaksha
            </Link>
            <p>Compare routes and share road hazards with your community.</p>
          </div>
          {groups.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2>{title}</h2>
              {links.map(([label, path]) => <Link key={path} to={path}>{label}</Link>)}
            </nav>
          ))}
        </div>
        <div className="footer-base">
          <small>&copy; {new Date().getFullYear()} RouteRaksha</small>
          <button type="button" aria-label="Back to top" title="Back to top" onClick={backToTop}>
            <ArrowUp size={20} />
          </button>
        </div>
      </div>
    </footer>
  );
}
