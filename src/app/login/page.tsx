"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(typeof result.error === "string" ? result.error : "Sign-in failed.");
        return;
      }

      const requested = searchParams.get("next") || "/";
      const safeNext = requested.startsWith("/") && !requested.startsWith("//")
        ? requested
        : "/";
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Could not reach the sign-in service. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#090909", color: "#f4f0e8" }}>
      <form onSubmit={submit} style={{ width: "100%", maxWidth: 390, padding: 28, border: "1px solid #4b4030", borderRadius: 18, background: "#11100e" }}>
        <p style={{ color: "#c8a96a", letterSpacing: ".18em", fontSize: 12, fontWeight: 700 }}>G.H.O.S.T.</p>
        <h1 style={{ margin: "12px 0 8px", fontSize: 28 }}>Private access</h1>
        <p style={{ color: "#b7b0a4", fontSize: 14, lineHeight: 1.6 }}>This G.H.O.S.T. test environment is access-restricted.</p>
        <label htmlFor="password" style={{ display: "block", margin: "22px 0 8px", fontSize: 13 }}>Access password</label>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} style={{ boxSizing: "border-box", width: "100%", padding: 13, color: "#fff", background: "#090909", border: "1px solid #62543c", borderRadius: 9 }} />
        {error ? <p role="alert" style={{ color: "#f0a39b", fontSize: 13 }}>{error}</p> : null}
        <button type="submit" disabled={busy} style={{ width: "100%", marginTop: 18, padding: 13, border: 0, borderRadius: 9, background: "#c8a96a", color: "#111", fontWeight: 700, cursor: busy ? "wait" : "pointer" }}>{busy ? "Signing in…" : "Enter G.H.O.S.T."}</button>
      </form>
    </main>
  );
}
