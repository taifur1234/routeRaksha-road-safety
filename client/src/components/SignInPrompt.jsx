import { Link } from "react-router-dom";
import { Route, TriangleAlert, Bell, History, UserRound } from "lucide-react";

export default function SignInPrompt({ destination }) {
  const [Icon, heading, purpose] = {
    "/profile": [UserRound, "Your profile", "manage your name and profile photo"],
    "/notifications": [Bell, "Notifications", "see your latest updates"],
    "/report-history": [History, "Report history", "track your reports and review decisions"],
    "/plan-route": [Route, "Plan your route", "compare routes and see reported hazards along the way"],
    "/report-accident": [TriangleAlert, "Report an accident", "submit a report and follow its review"],
  }[destination];
  return (
    <main className="access">
      <Icon size={44} aria-hidden />
      <h1>{heading}</h1>
      <p>Sign in to {purpose}.</p>
      <Link className="action" to={"/login?next=" + destination}>Sign in</Link>
      <Link to={"/signup?next=" + destination}>Create account</Link>
    </main>
  );
}
