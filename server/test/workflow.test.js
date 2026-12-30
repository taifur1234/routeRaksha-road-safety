import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { createServer } from "node:net";
import mongoose from "mongoose";
import AccidentReport from "../models/AccidentReport.js";
import { seedInitialBlackspots } from "../controllers/blackspotSeedController.js";

async function port() {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const value = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return value;
}

test("account, route, reporting and review lifecycle", { timeout: 60000 }, async t => {
  const dir = await mkdtemp(join(tmpdir(), "rr-test-"));
  const mongoPort = await port();
  const apiPort = await port();
  const url = "http://127.0.0.1:" + apiPort + "/api/";
  const env = {
    ...process.env, NODE_ENV: "test", PORT: String(apiPort),
    MONGO_URI: "mongodb://127.0.0.1:" + mongoPort + "/workflow",
    JWT_SECRET: randomUUID(), ADMIN_EMAIL: "review@example.org", ADMIN_PASSWORD: randomUUID(),
  };
  const mongo = spawn(process.env.MONGOD || "mongod", [
    "--dbpath", dir, "--port", String(mongoPort), "--bind_ip", "127.0.0.1",
  ], { stdio: "ignore" });
  let api;
  t.after(async () => {
    await mongoose.disconnect();
    for (const child of [api, mongo]) {
      if (child?.pid && child.exitCode === null && !child.signalCode) {
        const exit = once(child, "exit");
        child.kill();
        await exit;
      }
    }
    await rm(dir, { recursive: true, force: true });
  });
  await once(mongo, "spawn");
  await mongoose.connect(env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
  api = spawn(process.execPath, ["server.js"], { env, stdio: "inherit" });
  for (let i = 0; i < 80; i++) {
    if (api.exitCode !== null) assert.fail("API exited during startup");
    if (await fetch(url + "health").then(r => r.ok).catch(() => false)) break;
    await delay(200);
  }
  async function request(path, method = "GET", body, status = 200, cookie = "") {
    const response = await fetch(url + path, {
      method, headers: { cookie, "content-type": "application/json" }, body: JSON.stringify(body),
    });
    const result = await response.json();
    assert.equal(response.status, status, method + " " + path + ": " + result.message);
    return { ...result, cookie: response.headers.get("set-cookie")?.split(";")[0] };
  }
  assert.equal((await request("health")).mongodb.state, "connected");
  const seed = await AccidentReport.findOne({dataOrigin: "seed_blackspot"});
  assert.ok(seed);
  await AccidentReport.updateOne({_id: seed._id}, {$set: {status: "declined"}});
  assert.equal((await seedInitialBlackspots()).modified, 0);
  assert.equal((await AccidentReport.findById(seed._id)).status, "declined");

  await request("auth/profile", "GET", undefined, 401);
  await request("auth/google", "POST", {}, 400);
  await request("auth/google", "POST", {idToken: "invalid"}, 401);
  const account = { name: "Test Driver", email: "driver@example.org", password: "TestDrive123" };
  await request("auth/signup", "POST", account);
  await request("auth/signup", "POST", account, 409);
  const { cookie } = await request("auth/login", "POST", account);
  const user = (path, method, body, status) => request(path, method, body, status, cookie);
  assert.equal((await user("auth/profile")).user.email, account.email);
  await user("auth/profile", "PATCH", {name: "Test Traveller"});
  await user("contact/messages", "GET", undefined, 403);
  await user("contact", "POST", {firstName: "Test", lastName: "Driver", email: account.email,
    topic: "Product feedback", message: "Feedback from the isolated workflow test."}, 201);
  const trip = {routeName: "Morning", source: {label:"Start", lat:22, lng:75},
    destination: {label:"End", lat:23, lng:76}, routeType:"balanced", safetyScore:70,
    distanceMeters:150000, durationSeconds:8000};
  const {route} = await user("routes/saved", "POST", trip, 201);
  await user("routes/saved/" + route.id, "PATCH", {routeName:"Evening"});
  assert.equal((await user("routes/saved")).routes[0].routeName, "Evening");
  await user("routes/saved/" + route.id, "DELETE");
  await user("routes/history", "POST", trip, 201);
  assert.equal((await user("routes/history")).history.length, 1);
  await user("routes/history", "DELETE");
  const {report} = await user("reports", "POST", {location:"Sample crossing", description:"Poor visibility around a sharp turn at night.",
    type:"Dangerous turn", severity:"High", accidentTime:"20:00", latitude:20, longitude:77}, 201);
  const review = "reports/" + report.id + "/status";
  await user(review, "PATCH", {status:"approved"}, 403);
  const admin = await request("auth/login", "POST", {email:env.ADMIN_EMAIL, password:env.ADMIN_PASSWORD});
  await request(review, "PATCH", {status:"approved"}, 200, admin.cookie);
  assert.ok((await user("reports/approved")).reports.some(item => item.id === report.id));
  await user("reputation/me");
  await user("reputation/leaderboard");
  assert.ok((await user("notifications")).notifications.length);
  await user("notifications/read-all", "PATCH", {});
  assert.equal((await user("notifications")).unreadCount, 0);
  assert.match((await user("auth/logout", "POST", {})).cookie, /=$/);
});
