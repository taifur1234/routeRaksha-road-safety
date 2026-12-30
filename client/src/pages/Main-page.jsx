import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MapPinned, ShieldCheck, TriangleAlert, Trophy } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const tasks = [
  [MapPinned, "Compare routes", "Check travel time, distance and reported hazards before choosing a route.", "/plan-route"],
  [ShieldCheck, "Track a report", "See which of your reports are pending, approved or declined.", "/report-history"],
  [Trophy, "Meet the contributors", "Find the people behind reviewed road reports on the leaderboard.", "/leaderboard"],
];

export default function MainPage() {
  const { isLoggedIn } = useAuth();
  const destination = path => isLoggedIn ? path : "/login?next=" + path;
  return (
    <main className="home">
      <section className="road">
        <img src="/images/open-road-route.jpg" alt="" fetchPriority="high" />
        <div className="wrap">
          <h1>Plan a safer<br />route.</h1>
          <p>Compare routes across India with accident reports and road hazards marked along the way.</p>
          <div className="road-actions">
            <Link className="action" to={destination("/plan-route")}>Plan my route <ArrowRight size={20} /></Link>
            <Link className="action" to={destination("/report-accident")}><TriangleAlert size={18} /> Report an accident</Link>
          </div>
        </div>
      </section>
      <section aria-label="Travel and community" className="wrap tasks">
        {tasks.map(([Icon, title, description, path]) => (
          <Link key={path} to={path === "/leaderboard" ? path : destination(path)}>
            <Icon size={31} strokeWidth={1.8} />
            <h2>{title} <ArrowUpRight size={19} /></h2>
            <p>{description}</p>
          </Link>
        ))}
      </section>
      <section className="review">
        <div className="wrap">
          <img src="/images/report-blackspots-card.png" alt="A pothole beside a road under repair" loading="lazy" />
          <div>
            <h2>What happens after you report a hazard?</h2>
            <p>A reviewer checks the location and incident details. Approved reports appear in route results. You can follow the decision in your report history.</p>
            <p>Coverage varies. A road with no recorded incidents may still have hazards.</p>
            <Link to="/about">About RouteRaksha <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </main>
  );
}







