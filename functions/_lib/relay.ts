const DEFAULT_RELAY =
  "https://script.google.com/macros/s/AKfycbzakW7d4cCia25nhYPIAPNmhFduf5LA15vm1-cJxwzT30aKthbzubWLvrMoZKiSIzzD/exec";

export async function sendRelay(env: Env, payload: Record<string, unknown>): Promise<boolean> {
  const url = env.RELAY_URL || DEFAULT_RELAY;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
    return response.ok || response.status === 302 || response.type === "opaque";
  } catch {
    return false;
  }
}
