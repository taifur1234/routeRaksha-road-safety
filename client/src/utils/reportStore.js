import { authFetch } from "./session";
import { API_URL } from "../config/api";

async function requestReports(path = "", options = {}) {
  const response = await authFetch(`${API_URL}/api/reports${path}`, {
    ...options,
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Report service failed.");
  }

  return data;
}

async function readAccidentReports() {
  const data = await requestReports();
  if (!Array.isArray(data.reports)) throw new Error("Invalid report response.");
  return data.reports;
}

async function readApprovedAccidentReports() {
  const data = await requestReports("/approved");
  if (!Array.isArray(data.reports)) throw new Error("Invalid report response.");
  return data.reports;
}

async function ensureAccidentReports() {
  return readAccidentReports();
}

async function saveAccidentReport(report) {
  const hasImageFile = typeof File !== "undefined" && report.imageFile instanceof File;
  const body = hasImageFile ? new FormData() : JSON.stringify(report);

  if (hasImageFile) {
    Object.entries(report).forEach(([key, value]) => {
      if (key === "imageFile" || value === undefined || value === null) {
        return;
      }

      body.set(key, String(value));
    });
    body.set("image", report.imageFile);
  }

  const data = await requestReports("", {
    method: "POST",
    body,
  });

  return data.report;
}

async function updateAccidentReportStatus(id, status) {
  const data = await requestReports(`/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

  return data.report;
}

async function updateAccidentReport(id, updates) {
  const data = await requestReports(`/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });

  return data.report;
}

async function deleteAccidentReport(id) {
  const data = await requestReports(`/${id}`, {
    method: "DELETE",
  });

  return data.report;
}

export {
  deleteAccidentReport,
  ensureAccidentReports,
  readAccidentReports,
  readApprovedAccidentReports,
  saveAccidentReport,
  updateAccidentReport,
  updateAccidentReportStatus,
};
