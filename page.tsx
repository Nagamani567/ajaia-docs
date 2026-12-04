"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type OwnedDoc = { id: string; title: string; updatedAt: string; shareCount: number };
type SharedDoc = { id: string; title: string; updatedAt: string; role: string; owner: { name: string; email: string } };

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function Dashboard() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [owned, setOwned] = useState<OwnedDoc[]>([]);
  const [shared, setShared] = useState<SharedDoc[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "signed-out" | "error">("loading");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/documents");
    if (res.status === 401) return setState("signed-out");
    if (!res.ok) return setState("error");
    const data = await res.json();
    setOwned(data.owned);
    setShared(data.shared);
    setState("ready");
  }, []);

  useEffect(() => {
    load().catch(() => setState("error"));
  }, [load]);

  async function createDoc() {
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    setBusy(false);
    if (!res.ok) return setMessage((await res.json()).error ?? "Could not create document.");
    const { id } = await res.json();
    router.push(`/docs/${id}`);
  }

  async function uploadFile(file: File) {
    setBusy(true);
    setMessage(null);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/import", { method: "POST", body: form });
    setBusy(false);
    if (fileInput.current) fileInput.current.value = "";
    if (!res.ok) return setMessage((await res.json().catch(() => ({}))).error ?? "Upload failed.");
    const { id } = await res.json();
    router.push(`/docs/${id}`);
  }

  async function deleteDoc(doc: OwnedDoc) {
    if (!window.confirm(`Delete "${doc.title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/documents/${doc.id}`, { method: "DELETE" });
    if (!res.ok) return setMessage((await res.json()).error ?? "Delete failed.");
    setOwned((list) => list.filter((d) => d.id !== doc.id));
  }

  if (state === "loading") return <p className="muted center">Loading…</p>;
  if (state === "error") return <p className="error-text center">Something went wrong loading your documents. Please refresh.</p>;
  if (state === "signed-out")
    return (
      <div className="empty-state">
        <h1>Welcome to Ajaia Docs</h1>
        <p>Choose a demo user in the top-right corner to sign in.</p>
        <p className="muted">Try Alice first — she owns a document shared with Bob (editor) and Carol (viewer).</p>
      </div>
    );

  return (
    <div className="dashboard">
      <div className="actions">
        <button className="primary" onClick={createDoc} disabled={busy}>
          + New document
        </button>
        <button onClick={() => fileInput.current?.click()} disabled={busy}>
          Upload file
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".txt,.md,.docx"
          hidden
          onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0])}
        />
        <span className="muted small">Upload turns a .txt, .md or .docx file (max 2 MB) into a new editable document.</span>
      </div>
      {message && <p className="error-text">{message}</p>}

      <section>
        <h2>My documents</h2>
        {owned.length === 0 ? (
          <p className="muted">You don&apos;t own any documents yet. Create one or upload a file.</p>
        ) : (
          <ul className="doc-list">
            {owned.map((d) => (
              <li key={d.id}>
                <Link href={`/docs/${d.id}`} className="doc-title">
                  {d.title}
                </Link>
                {d.shareCount > 0 && <span className="badge">Shared with {d.shareCount}</span>}
                <span className="muted small">Edited {formatDate(d.updatedAt)}</span>
                <button className="link danger" onClick={() => deleteDoc(d)}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Shared with me</h2>
        {shared.length === 0 ? (
          <p className="muted">Nothing has been shared with you yet.</p>
        ) : (
          <ul className="doc-list">
            {shared.map((d) => (
              <li key={d.id}>
                <Link href={`/docs/${d.id}`} className="doc-title">
                  {d.title}
                </Link>
                <span className={`badge ${d.role}`}>{d.role === "viewer" ? "Can view" : "Can edit"}</span>
                <span className="muted small">
                  Owner: {d.owner.name} · Edited {formatDate(d.updatedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
