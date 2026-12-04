"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { JSONContent } from "@tiptap/react";
import Editor from "@/components/Editor";
import ShareDialog, { type ShareEntry } from "@/components/ShareDialog";

type Doc = {
  id: string;
  title: string;
  content: JSONContent;
  updatedAt: string;
  role: "owner" | "editor" | "viewer";
  owner: { id: string; name: string; email: string };
  shares: ShareEntry[];
};

type SaveStatus = "saved" | "unsaved" | "saving" | "error";
type Patch = { title?: string; content?: JSONContent };

const AUTOSAVE_DELAY_MS = 800;

export default function DocumentPage({ params }: { params: { id: string } }) {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  // Autosave state lives in refs so rapid typing doesn't trigger re-renders.
  const pending = useRef<Patch>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    fetch(`/api/documents/${params.id}`)
      .then(async (res) => {
        if (res.status === 401) throw new Error("Please choose a user in the top-right corner to sign in.");
        if (res.status === 404) throw new Error("This document doesn't exist or you don't have access to it.");
        if (!res.ok) throw new Error("Could not load the document.");
        return res.json();
      })
      .then((d: Doc) => {
        setDoc(d);
        setTitle(d.title);
      })
      .catch((e: Error) => setLoadError(e.message));
  }, [params.id]);

  const flush = useCallback(async () => {
    if (inFlight.current) {
      // A save is already running; try again shortly so saves never overlap.
      timer.current = setTimeout(flush, AUTOSAVE_DELAY_MS);
      return;
    }
    const body = pending.current;
    if (Object.keys(body).length === 0) return;
    pending.current = {};
    inFlight.current = true;
    setStatus("saving");
    try {
      const res = await fetch(`/api/documents/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Save failed.");
      setSaveError(null);
      setStatus(Object.keys(pending.current).length ? "unsaved" : "saved");
    } catch (e) {
      // Put the failed changes back so the next attempt includes them.
      pending.current = { ...body, ...pending.current };
      setSaveError((e as Error).message);
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }, [params.id]);

  const queueSave = useCallback(
    (patch: Patch) => {
      pending.current = { ...pending.current, ...patch };
      setStatus("unsaved");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, AUTOSAVE_DELAY_MS);
    },
    [flush],
  );

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (status !== "saved") e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [status]);

  if (loadError)
    return (
      <div className="empty-state">
        <p className="error-text">{loadError}</p>
        <Link href="/">← Back to documents</Link>
      </div>
    );
  if (!doc) return <p className="muted center">Loading document…</p>;

  const canEdit = doc.role !== "viewer";
  const titleInvalid = title.trim().length === 0;

  return (
    <div className="doc-page">
      <div className="doc-header">
        <Link href="/" className="back" onClick={() => flush()}>
          ← Documents
        </Link>
        <input
          className={`title-input ${titleInvalid ? "invalid" : ""}`}
          value={title}
          readOnly={!canEdit}
          maxLength={200}
          aria-label="Document title"
          onChange={(e) => {
            setTitle(e.target.value);
            if (e.target.value.trim()) queueSave({ title: e.target.value });
          }}
        />
        <SaveIndicator status={status} canEdit={canEdit} onRetry={flush} />
        {doc.role === "owner" ? (
          <button className="primary" onClick={() => setShareOpen(true)}>
            Share{doc.shares.length ? ` (${doc.shares.length})` : ""}
          </button>
        ) : (
          <span className="badge">Owned by {doc.owner.name}</span>
        )}
      </div>
      {titleInvalid && canEdit && <p className="error-text small">Title can&apos;t be empty — it won&apos;t be saved until you add one.</p>}
      {!canEdit && <p className="notice">You have view-only access. Ask {doc.owner.name} for edit access.</p>}
      {saveError && <p className="error-text small">{saveError}</p>}

      <Editor initialContent={doc.content} editable={canEdit} onChange={(content) => queueSave({ content })} />

      {shareOpen && (
        <ShareDialog
          docId={doc.id}
          shares={doc.shares}
          onChange={(shares) => setDoc({ ...doc, shares })}
          onClose={() => setShareOpen(false)}
        />
      )}
    </div>
  );
}

function SaveIndicator({ status, canEdit, onRetry }: { status: SaveStatus; canEdit: boolean; onRetry: () => void }) {
  if (!canEdit) return <span className="save-status muted">View only</span>;
  if (status === "error")
    return (
      <span className="save-status error-text">
        Not saved · <button className="link" onClick={onRetry}>Retry</button>
      </span>
    );
  const text = { saved: "All changes saved", unsaved: "Unsaved changes…", saving: "Saving…" }[status];
  return <span className="save-status muted">{text}</span>;
}
