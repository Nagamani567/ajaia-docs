"use client";

import { useEffect, useState } from "react";

type User = { id: string; name: string; email: string };

// Mock sign-in: choose which seeded user you are. Switching reloads the app.
export default function UserSwitcher() {
  const [users, setUsers] = useState<User[]>([]);
  const [current, setCurrent] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetch("/api/users").then((r) => r.json()), fetch("/api/me").then((r) => r.json())])
      .then(([u, me]) => {
        setUsers(u.users ?? []);
        setCurrent(me.user?.id ?? "");
      })
      .catch(() => setError("Can't reach the server"));
  }, []);

  async function switchTo(userId: string) {
    setCurrent(userId);
    if (!userId) {
      await fetch("/api/session", { method: "DELETE" });
    } else {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) {
        setError("Sign-in failed");
        return;
      }
    }
    window.location.href = "/";
  }

  if (error) return <span className="error-text">{error}</span>;

  return (
    <label className="switcher">
      <span className="muted">Signed in as</span>
      <select value={current} onChange={(e) => switchTo(e.target.value)} aria-label="Signed in as">
        <option value="">— choose a demo user —</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} · {u.email}
          </option>
        ))}
      </select>
    </label>
  );
}
