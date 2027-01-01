const DEFAULT_RELAY =
  "https://script.google.com/macros/s/AKfycbzakW7d4cCia25nhYPIAPNmhFduf5LA15vm1-cJxwzT30aKthbzubWLvrMoZKiSIzzD/exec";

export function relayAccepted(status: number, body: string): boolean {
  const trimmed = body.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as { ok?: unknown };
      if (parsed.ok === false) return false;
      if (parsed.ok === true) return true;
    } catch {
      return false;
    }
  }
  return status >= 200 && status < 400;
}

export async function sendRelay(env: Env, payload: Record<string, unknown>): Promise<boolean> {
  const url = env.RELAY_URL || DEFAULT_RELAY;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
    });
    const body = await response.text();
    const accepted = relayAccepted(response.status, body);
    if (!accepted) {
      console.error("Mail relay rejected the message", response.status, body.slice(0, 180));
    }
    return accepted;
  } catch (error) {
    console.error("Mail relay request failed", error instanceof Error ? error.message : "unknown error");
    return false;
  }
}
