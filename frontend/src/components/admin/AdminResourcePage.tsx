"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import {
  jsonBody,
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";

type Row = Record<string, unknown>;
type Action = {
  label: string;
  path: (row: Row) => string;
  body: (row: Row, reason: string) => Row;
  tone?: "danger";
};

export interface AdminResourceConfig {
  title: string;
  description: string;
  endpoint: string;
  icon?:
    | "home"
    | "compass"
    | "search"
    | "sparkles"
    | "library"
    | "user"
    | "arrow"
    | "play"
    | "bell"
    | "bookmark"
    | "film"
    | "upload"
    | "message"
    | "settings"
    | "close";
  search?: boolean;
  status?: boolean;
  columns: { key: string; label: string }[];
  actions?: Action[];
}

function display(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value);
  if (String(value).includes("T")) {
    const date = new Date(String(value));
    if (!Number.isNaN(date.valueOf())) return date.toLocaleString();
  }
  return String(value);
}

export function AdminResourcePage({ config }: { config: AdminResourceConfig }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const requestPath = useMemo(() => {
    const query = new URLSearchParams();
    if (search.trim()) query.set("search", search.trim());
    if (status) query.set("status", status);
    return `${config.endpoint}${query.size ? `?${query.toString()}` : ""}`;
  }, [config.endpoint, search, status]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await platformRequest<unknown>(requestPath);
      const listed = resultList<Row>(response);
      setRows(
        listed.length
          ? listed
          : response && typeof response === "object"
            ? [response as Row]
            : [],
      );
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "The data could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [requestPath]);

  useEffect(() => void load(), [load]);

  async function runAction(action: Action, row: Row) {
    const reason = window.prompt(
      `Reason for ${action.label.toLowerCase()} (required for audit):`,
    );
    if (reason === null) return;
    if (!reason.trim()) {
      setActionError("A reason is required for audited actions.");
      return;
    }
    setActionError("");
    try {
      await platformRequest(action.path(row), {
        method: "POST",
        ...jsonBody(action.body(row, reason.trim())),
      });
      await load();
    } catch (failure) {
      setActionError(
        failure instanceof PlatformError
          ? failure.message
          : "The action could not be completed.",
      );
    }
  }

  return (
    <main className="admin-content">
      <header className="admin-page-heading">
        <div>
          <span>ADMIN OPERATIONS</span>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
        <button
          className="button button--secondary button--compact"
          onClick={() => void load()}
          disabled={loading}
        >
          {loading ? "Refreshing…" : "Refresh data"}
        </button>
      </header>
      {config.search || config.status ? (
        <div className="admin-resource-toolbar">
          {config.search ? (
            <label>
              <span className="sr-only">Search</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`Search ${config.title.toLowerCase()}…`}
              />
            </label>
          ) : null}
          {config.status ? (
            <label>
              <span className="sr-only">Status</span>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="active">Active</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="failed">Failed</option>
              </select>
            </label>
          ) : null}
        </div>
      ) : null}
      {error ? (
        <div className="admin-inline-error" role="alert">
          {error}{" "}
          <button className="text-button" onClick={() => void load()}>
            Try again
          </button>
        </div>
      ) : null}
      {actionError ? (
        <div className="admin-inline-error" role="alert">
          {actionError}
        </div>
      ) : null}
      <section className="admin-resource-panel" aria-busy={loading}>
        {loading && !rows.length ? (
          <div className="admin-skeleton-panel" />
        ) : rows.length ? (
          <div className="admin-resource-table-wrap">
            <table className="admin-resource-table">
              <thead>
                <tr>
                  {config.columns.map((column) => (
                    <th key={column.key}>{column.label}</th>
                  ))}
                  {config.actions?.length ? <th>Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={String(row.id ?? row.key ?? index)}>
                    {config.columns.map((column) => (
                      <td key={column.key}>{display(row[column.key])}</td>
                    ))}
                    {config.actions?.length ? (
                      <td>
                        <div className="admin-resource-actions">
                          {config.actions.map((action) => (
                            <button
                              className={`button button--compact ${action.tone === "danger" ? "button--danger" : "button--secondary"}`}
                              key={action.label}
                              onClick={() => void runAction(action, row)}
                            >
                              {action.label}
                            </button>
                          ))}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty-state">
            <Icon name={config.icon ?? "sparkles"} />
            <h2>No {config.title.toLowerCase()} found</h2>
            <p>There are no records matching the current filters.</p>
          </div>
        )}
      </section>
    </main>
  );
}
