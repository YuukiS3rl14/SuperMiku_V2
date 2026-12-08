import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const port = "8766";
export const testSite = "http://127.0.0.1:" + port;

async function responds() {
  try {
    const response = await fetch(testSite, { signal: AbortSignal.timeout(500) });
    return (await response.text()).includes("<title>Super Miku</title>");
  } catch {
    return false;
  }
}

export default async function startServer() {
  if (await responds()) throw new Error("El puerto 8766 ya está ocupado por un servidor de Super Miku.");

  const python = process.platform === "win32" ? "python" : "python3";
  const server = spawn(python, ["-m", "http.server", port, "--bind", "127.0.0.1"], {
    stdio: "ignore",
    windowsHide: true
  });
  let launchError;
  server.on("error", error => { launchError = error; });
  const closed = new Promise(resolve => server.once("close", resolve));

  async function stop() {
    if (server.exitCode === null && server.pid) server.kill();
    await closed;
  }

  try {
    for (let attempt = 0; attempt < 30; attempt++) {
      if (launchError) throw launchError;
      if (server.exitCode !== null) throw new Error("El servidor Python terminó con código " + server.exitCode);
      if (await responds()) return stop;
      await delay(100);
    }
    throw new Error("El servidor de pruebas no respondió en " + testSite);
  } catch (error) {
    await stop();
    throw error;
  }
}
