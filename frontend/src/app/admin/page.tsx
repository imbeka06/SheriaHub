"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

export default function AdminPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace("/login");
      else if (user.role !== "ADMIN") router.replace("/student");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user || user.role !== "ADMIN") return;
    const token = localStorage.getItem("sheriahub_token");
    fetch("http://localhost:3001/api/v1/admin/stats", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => r.json())
      .then((d) => setStats(d.stats))
      .catch(() => {});
    fetch("http://localhost:3001/api/v1/admin/users", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => r.json())
      .then((d) => setUsers(d.users || []))
      .catch(() => {});
  }, [user]);

  if (loading || !user) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--paper)", color: "var(--slate)" }}>
        Loading SheriaHub...
      </div>
    );
  }

  const roleBadge = (role: string) => {
    const cls = role === "ADMIN" ? "trust-badge official" : "trust-badge verified";
    return <span className={cls}>{role}</span>;
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">§</div>
          <div>
            <div className="brand-name">SheriaHub</div>
            <small>Admin Console</small>
          </div>
        </div>
        <div className="nav-groups">
          <div className="nav-group">
            <p className="nav-label">System</p>
            <nav className="nav">
              <button className="active"><span className="ico">⌂</span>Admin Overview</button>
              <button><span className="ico">◔</span>Users &amp; Roles</button>
              <button><span className="ico">◷</span>Compliance &amp; Audit</button>
            </nav>
          </div>
        </div>
        <div className="sidebar-bottom">
          <div className="dev-credit">Developed by <strong>I&amp;I Solutions</strong></div>
          <div className="profile-mini">
            <div className="avatar">AD</div>
            <div>
              <strong style={{ color: "#fff" }}>{user.name}</strong><br />
              <span>System Admin</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <div className="eyebrow">Administration</div>
          </div>
          <div className="top-actions">
            <button onClick={logout} className="pill-btn" style={{ border: "none", background: "transparent", color: "var(--slate)", cursor: "pointer" }}>Log out</button>
            <div className="avatar" style={{ marginLeft: "10px" }}>AD</div>
          </div>
        </header>

        <div className="content">
          <div className="welcome">
            <div>
              <div className="eyebrow">Admin Console</div>
              <h1>System Overview</h1>
              <p>User provisioning, role-based access control, and platform health.</p>
            </div>
          </div>

          <div className="stats">
            <div className="stat"><div className="stat-top">Total Users</div><strong>{stats ? stats.totalUsers : "—"}</strong><small>Registered accounts</small></div>
            <div className="stat"><div className="stat-top">Students</div><strong>{stats ? stats.students : "—"}</strong><small>Active learners</small></div>
            <div className="stat"><div className="stat-top">Admins</div><strong>{stats ? stats.admins : "—"}</strong><small>System administrators</small></div>
            <div className="stat"><div className="stat-top">Legal Documents</div><strong>{stats ? stats.documents : "—"}</strong><small>Indexed in library</small></div>
          </div>

          <div className="panel">
            <div className="panel-head"><h2>Users &amp; Roles</h2><span className="tag">{users.length} total</span></div>
            {users.length === 0 ? (
              <p style={{ color: "var(--slate)" }}>No users found.</p>
            ) : (
              <div style={{ maxHeight: "480px", overflowY: "auto" }}>
                {users.map((u: any) => (
                  <div className="task" key={u.id}>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: "block" }}>{u.name}</strong>
                      <span style={{ fontSize: "11px", color: "var(--slate)" }}>{u.email}</span>
                      {u.institution ? <span style={{ fontSize: "11px", color: "var(--slate)" }}> · {u.institution}{u.programme ? ` · ${u.programme}` : ""}{u.yearOfStudy ? ` · ${u.yearOfStudy}` : ""}</span> : null}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      {roleBadge(u.role)}
                      <span className="tag">{new Date(u.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
