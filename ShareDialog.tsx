"use client";

import { useState } from "react";

export type ShareEntry = { id: string; name: string; email: string; role: string };

type Props = {
  docId: string;
  shares: ShareEntry[];
  onChange: (shares: ShareEntry[]) => void;
  onClose: () => void;
};

export default function ShareDialog({ docId, shares, onChange, onClose }: Props) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("editor");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function share(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await fetch(`/api/documents/${docId}/shares`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role }),
    });
    setBusy(false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error ?? "Could not share.");
    onChange([...shares.filter((s) => s.id !== data.id), data]);
    setEmail("");
  }

  async function revoke(userId: string) {
    const res = await fetch(`/api/documents/${docId}/shares/${userId}`, { method: "DELETE" });
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? "Could not remove access.");
    onChange(shares.filter((s) => s.id !== userId));
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="share-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="share-title">Share document</h2>
        <form onSubmit={share} className="share-form">
          <input
            type="email"
            placeholder="bob@ajaia.test"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            aria-label="Email to share with"
          />
          <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Access level">
            <option value="editor">Can edit</option>
            <option value="viewer">Can view</option>
          </select>
          <button className="primary" disabled={busy}>
            Share
          </button>
        </form>
        <p className="muted small">Demo accounts: alice@ajaia.test, bob@ajaia.test, carol@ajaia.test</p>
        {error && <p className="error-text">{error}</p>}

        <h3>People with access</h3>
        {shares.length === 0 ? (
          <p className="muted">Only you can see this document.</p>
        ) : (
          <ul className="share-list">
            {shares.map((s) => (
              <li key={s.id}>
                <span>
                  {s.name} <span className="muted small">{s.email}</span>
                </span>
                <span className={`badge ${s.role}`}>{s.role === "viewer" ? "Can view" : "Can edit"}</span>
                <button className="link danger" onClick={() => revoke(s.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="modal-footer">
          <button onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
