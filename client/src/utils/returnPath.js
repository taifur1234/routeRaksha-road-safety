export function getReturnPath() {
  const next = new URLSearchParams(window.location.search).get("next");
  return ["/plan-route", "/report-accident", "/contact", "/profile", "/report-history", "/notifications"].includes(next) ? next : "/";
}
