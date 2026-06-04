import { networkInterfaces } from "node:os";
import { spawn } from "node:child_process";

/** Wi-Fi/LAN IPv4 주소 수집 (내부 루프백 제외) */
function getLanIps() {
  const ips = [];
  for (const entries of Object.values(networkInterfaces())) {
    for (const net of entries ?? []) {
      if (net.family === "IPv4" && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return [...new Set(ips)];
}

const lanIps = getLanIps();
const port = process.env.PORT ?? "3000";

console.log("");
console.log("집보러GO dev 서버 — 모바일 접속 주소:");
if (lanIps.length === 0) {
  console.log("  (LAN IP를 찾지 못했습니다. PC와 휴대폰이 같은 Wi-Fi인지 확인하세요.)");
} else {
  for (const ip of lanIps) {
    console.log(`  http://${ip}:${port}`);
  }
}
console.log(`  http://localhost:${port}  (PC 로컬)`);
console.log("");

const child = spawn(
  process.platform === "win32" ? "npx.cmd" : "npx",
  ["next", "dev", "-H", "0.0.0.0", "-p", port],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      ALLOWED_DEV_ORIGINS: lanIps.join(","),
    },
    shell: process.platform === "win32",
  },
);

child.on("exit", (code) => process.exit(code ?? 0));
