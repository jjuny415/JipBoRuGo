import { networkInterfaces } from "node:os";
import { spawn, spawnSync } from "node:child_process";

const isWin = process.platform === "win32";

/** 지정 포트를 점유 중인 좀비 프로세스를 정리 (시작 전 EADDRINUSE 예방) */
function freePort(targetPort) {
  try {
    if (isWin) {
      const res = spawnSync("netstat", ["-ano"], { encoding: "utf8" });
      const pids = new Set();
      for (const line of (res.stdout ?? "").split("\n")) {
        if (line.includes("LISTENING") && line.includes(`:${targetPort} `)) {
          const pid = line.trim().split(/\s+/).pop();
          if (pid && pid !== "0") pids.add(pid);
        }
      }
      for (const pid of pids) {
        console.log(`  · 포트 ${targetPort} 점유 프로세스(PID ${pid}) 정리`);
        spawnSync("taskkill", ["/F", "/T", "/PID", pid]);
      }
    } else {
      const res = spawnSync("lsof", ["-ti", `tcp:${targetPort}`], {
        encoding: "utf8",
      });
      for (const pid of (res.stdout ?? "").split("\n").map((s) => s.trim())) {
        if (pid) {
          console.log(`  · 포트 ${targetPort} 점유 프로세스(PID ${pid}) 정리`);
          spawnSync("kill", ["-9", pid]);
        }
      }
    }
  } catch {
    // 정리 실패해도 dev 서버 시작은 계속 시도
  }
}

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

// 이전에 비정상 종료로 남은 좀비 dev 서버 정리
freePort(port);

console.log("");
console.log("집보러GO dev 서버 — 모바일 접속 주소:");
if (lanIps.length === 0) {
  console.log("  (LAN IP를 찾지 못했습니다. PC와 휴대폰이 같은 Wi-Fi인지 확인하세요.)");
} else {
  for (const ip of lanIps) {
    console.log(`  http://${ip}:${port}`);
  }
}
console.log(`  http://127.0.0.1:${port}  (PC — localhost가 안 되면 이 주소)`);
console.log(`  http://localhost:${port}  (PC 로컬)`);
console.log("");

// Windows Chrome은 localhost를 ::1(IPv6)로 먼저 붙인다.
// 0.0.0.0만 들으면 ERR_CONNECTION_REFUSED(-102)가 난다. :: 는 dual-stack.
const hostname = "::";

// OneDrive가 .next rename/lock 할 때 Turbopack보다 webpack이 안정적
const child = spawn(
  isWin ? "npx.cmd" : "npx",
  ["next", "dev", "-H", hostname, "-p", port, "--webpack"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      ALLOWED_DEV_ORIGINS: lanIps.join(","),
    },
    shell: isWin,
  },
);

/** 부모가 죽을 때 자식(next dev) 트리까지 확실히 종료 → 좀비 방지 */
let killed = false;
function killChildTree() {
  if (killed || child.pid == null) return;
  killed = true;
  try {
    if (isWin) {
      spawnSync("taskkill", ["/F", "/T", "/PID", String(child.pid)]);
    } else {
      child.kill("SIGTERM");
    }
  } catch {
    // 무시
  }
}

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"]) {
  process.on(signal, () => {
    killChildTree();
    process.exit(0);
  });
}
process.on("exit", killChildTree);

child.on("exit", (code) => process.exit(code ?? 0));
