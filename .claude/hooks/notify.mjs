import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const BEEP_COUNTS = { ask: 3, announce: 1, quiet: 0 };
const DEFAULT_MODE = "announce";
const PLAY_GAP_MS = 300;
const IDLE_THRESHOLD_MS = 60_000;
const REPEAT_DELAY_MS = 180_000;
const ALERT_LIMIT = 3;
const MAC_SOUND = "/System/Library/Sounds/Glass.aiff";
const MAC_VOLUME = "4";
const WINDOWS_SOUND = "C:\\Windows\\Media\\Windows Notify System Generic.wav";
const WINDOWS_TAIL_MS = 2000;
const ACTIVE_WINDOW_MS = 60_000;
const EDITOR_PROCESS_NAMES = new Set(["Code", "Code - Insiders"]);
const ACTIVITY_PROBE = `
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class ClaudeNotifyProbe {
    [StructLayout(LayoutKind.Sequential)] struct LastInputInfo { public uint cbSize; public uint dwTime; }
    [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref LastInputInfo info);
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr window, out uint processId);
    public static uint IdleMs() {
        var info = new LastInputInfo();
        info.cbSize = (uint)Marshal.SizeOf(info);
        GetLastInputInfo(ref info);
        return unchecked((uint)Environment.TickCount - info.dwTime);
    }
    public static uint ForegroundProcessId() {
        uint id;
        GetWindowThreadProcessId(GetForegroundWindow(), out id);
        return id;
    }
}
'@
function Get-ForegroundName { try { (Get-Process -Id ([ClaudeNotifyProbe]::ForegroundProcessId()) -ErrorAction Stop).ProcessName } catch { "" } }
`;
const PROBE_ONCE = `${ACTIVITY_PROBE}
"$([ClaudeNotifyProbe]::IdleMs())|$(Get-ForegroundName)"
`;
const WATCH_INTERVAL_MS = 1000;
const WATCH_RECENT_MS = 1500;
const WATCH_PROBE = `${ACTIVITY_PROBE}
$editors = @(${[...EDITOR_PROCESS_NAMES].map((name) => `'${name}'`).join(", ")})
while ($true) {
    $name = Get-ForegroundName
    if ($editors -contains $name -and [ClaudeNotifyProbe]::IdleMs() -lt ${WATCH_RECENT_MS}) { "active|$name"; break }
    Start-Sleep -Milliseconds ${WATCH_INTERVAL_MS}
}
`;

const [command, ...args] = process.argv.slice(2);

const BURIED_REPLY_REASON =
    "Part of your reply was written before a tool call. The user's interface folds all text written between tool calls into a summary row they cannot open, so they have not seen it; only the text after the last tool call reaches them. Write the whole reply again now, as the final message, with no tool call after it.";

const readHookInput = () => {
    try {
        return JSON.parse(readFileSync(0, "utf8"));
    } catch {
        return {};
    }
};

const readSessionId = (input = readHookInput()) => input.session_id ?? "default";

const readTurnBlocks = (transcriptPath) => {
    let lines;

    try {
        lines = readFileSync(transcriptPath, "utf8").split(/\r?\n/);
    } catch {
        return [];
    }

    const blocks = [];

    for (let index = lines.length - 1; index >= 0; index--) {
        let entry;

        try {
            entry = JSON.parse(lines[index]);
        } catch {
            continue;
        }

        const content = entry.message?.content;

        if (entry.type === "user") {
            const isToolResult = Array.isArray(content) && content.some((block) => block.type === "tool_result");

            if (!isToolResult && !entry.isMeta) break;
        } else if (entry.type === "assistant" && Array.isArray(content)) {
            blocks.unshift(...content);
        }
    }

    return blocks;
};

const getIsReplyBuried = (input) => {
    if (input.stop_hook_active || !input.transcript_path) return false;

    const segments = [0];

    for (const block of readTurnBlocks(input.transcript_path)) {
        if (block.type === "tool_use") segments.push(0);
        else if (block.type === "text") segments[segments.length - 1] += block.text.trim().length;
    }

    const finalLength = segments.pop();

    return segments.some((length) => length > finalLength);
};

const pathsFor = (sessionId) => {
    const base = join(tmpdir(), `claude-notify-${sessionId}`);

    return { stamp: base, mode: `${base}.mode`, alert: `${base}.alert`, seen: `${base}.seen` };
};

const readText = (path) => {
    try {
        return readFileSync(path, "utf8").trim();
    } catch {
        return undefined;
    }
};

const beep = (count) => {
    if (count === 0) return;

    if (process.platform === "darwin") {
        for (let index = 0; index < count; index++) {
            setTimeout(() => spawn("afplay", ["-v", MAC_VOLUME, MAC_SOUND], { stdio: "ignore" }), index * PLAY_GAP_MS);
        }
    } else if (process.platform === "win32") {
        const plays = Array.from(
            { length: count },
            () => `(New-Object Media.SoundPlayer '${WINDOWS_SOUND}').Play(); Start-Sleep -Milliseconds ${PLAY_GAP_MS}`,
        ).join("; ");

        spawn("powershell.exe", ["-NoProfile", "-Command", `${plays}; Start-Sleep -Milliseconds ${WINDOWS_TAIL_MS}`], {
            stdio: "ignore",
            windowsHide: true,
        });
    }
};

const logDecision = (sessionId, text) => {
    try {
        appendFileSync(join(tmpdir(), `claude-notify-${sessionId}.log`), `${new Date().toISOString()} ${text}\n`);
    } catch {}
};

const getIsActiveInEditor = (sessionId, label) => {
    if (process.platform !== "win32") return false;

    const startedAt = Date.now();

    try {
        const output = execFileSync(
            "powershell.exe",
            ["-NoProfile", "-EncodedCommand", Buffer.from(PROBE_ONCE, "utf16le").toString("base64")],
            { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 10_000, windowsHide: true },
        ).trim();
        const [idleMs, name] = output.split("|");
        const isActive = Number(idleMs) < ACTIVE_WINDOW_MS && EDITOR_PROCESS_NAMES.has(name);

        logDecision(
            sessionId,
            `${label} probe=${Date.now() - startedAt}ms idle=${idleMs}ms front="${name}" active=${isActive}`,
        );

        return isActive;
    } catch (error) {
        logDecision(
            sessionId,
            `${label} probe FAILED after ${Date.now() - startedAt}ms: ${error?.code ?? error?.message}`,
        );

        return false;
    }
};

const startFollowUps = (sessionId, alertId, count, alertsLeft) => {
    if (alertsLeft <= 0) return;

    spawn(
        process.execPath,
        [fileURLToPath(import.meta.url), "follow-up", sessionId, alertId, String(count), String(alertsLeft)],
        {
            detached: true,
            stdio: "ignore",
            windowsHide: true,
        },
    ).unref();
};

const watchEditorActivity = (sessionId, alertId, onActive) => {
    if (process.platform !== "win32") return undefined;

    const watcher = spawn(
        "powershell.exe",
        ["-NoProfile", "-EncodedCommand", Buffer.from(WATCH_PROBE, "utf16le").toString("base64")],
        { stdio: ["ignore", "pipe", "ignore"], windowsHide: true },
    );

    watcher.stdout.setEncoding("utf8");
    watcher.stdout.on("data", (output) => {
        if (!output.startsWith("active")) return;

        logDecision(sessionId, `follow-up ${alertId} watcher saw activity in "${output.trim().split("|")[1]}"`);
        onActive();
    });
    watcher.on("error", (error) => logDecision(sessionId, `follow-up ${alertId} watcher FAILED: ${error?.message}`));

    return watcher;
};

const followUp = (sessionId, alertId, count, alertsLeft) => {
    const paths = pathsFor(sessionId);
    let timer;

    const watcher = watchEditorActivity(sessionId, alertId, () => {
        writeFileSync(paths.seen, String(Date.now()));
        clearTimeout(timer);
        logDecision(sessionId, `follow-up ${alertId} stopped by editor activity`);
    });

    const finish = () => {
        if (watcher && watcher.exitCode === null) watcher.kill();
    };

    const tick = (left) => {
        timer = setTimeout(() => {
            const isCurrent = readText(paths.alert) === alertId;
            const hasHeardBack =
                Number(readText(paths.stamp) ?? 0) > Number(alertId) ||
                Number(readText(paths.seen) ?? 0) > Number(alertId);

            if (!isCurrent || hasHeardBack) {
                logDecision(sessionId, `follow-up ${alertId} stopped current=${isCurrent} heardBack=${hasHeardBack}`);
                finish();

                return;
            }

            const isActive = getIsActiveInEditor(sessionId, `follow-up ${alertId} left=${left}`);

            logDecision(sessionId, `follow-up ${alertId} ${isActive ? "silent" : `BEEP x${count}`}`);

            if (!isActive) beep(count);

            if (left > 1) tick(left - 1);
            else finish();
        }, REPEAT_DELAY_MS);
    };

    tick(alertsLeft);
};

if (command === "start") {
    writeFileSync(pathsFor(readSessionId()).stamp, String(Date.now()));
} else if (command === "mark") {
    const [mode, sessionId] = args;

    if (Object.hasOwn(BEEP_COUNTS, mode ?? "") && sessionId) writeFileSync(pathsFor(sessionId).mode, mode);
} else if (command === "guard") {
    const input = readHookInput();

    if (getIsReplyBuried(input)) {
        logDecision(readSessionId(input), "guard BLOCK reply written before the last tool call");
        process.stdout.write(JSON.stringify({ decision: "block", reason: BURIED_REPLY_REASON }));
    }
} else if (command === "follow-up") {
    const [sessionId, alertId, count, alertsLeft] = args;

    followUp(sessionId, alertId, Number(count), Number(alertsLeft));
} else {
    const input = readHookInput();
    const sessionId = readSessionId(input);
    const paths = pathsFor(sessionId);
    const isBuried = getIsReplyBuried(input);
    const marked = readText(paths.mode);
    const hasWorked =
        input.transcript_path !== undefined &&
        readTurnBlocks(input.transcript_path).some((block) => block.type === "tool_use");
    const mode = Object.hasOwn(BEEP_COUNTS, marked ?? "") ? marked : hasWorked ? DEFAULT_MODE : "quiet";

    const count = isBuried ? 0 : BEEP_COUNTS[mode];

    if (isBuried) logDecision(sessionId, "stop held: guard sent the reply back to be rewritten");
    else rmSync(paths.mode, { force: true });

    if (count > 0) {
        const now = Date.now();
        const alertId = String(now);
        const stamp = Number(readText(paths.stamp) ?? 0);
        const isIdle = now - stamp >= IDLE_THRESHOLD_MS;
        const shouldPlay = isIdle && !getIsActiveInEditor(sessionId, `stop ${alertId} mode=${mode}`);

        logDecision(
            sessionId,
            `stop ${alertId} mode=${mode} sinceMessage=${now - stamp}ms ${shouldPlay ? `BEEP x${count}` : "silent"}`,
        );

        writeFileSync(paths.alert, alertId);

        if (shouldPlay) beep(count);

        startFollowUps(sessionId, alertId, count, shouldPlay ? ALERT_LIMIT - 1 : ALERT_LIMIT);
    }
}
