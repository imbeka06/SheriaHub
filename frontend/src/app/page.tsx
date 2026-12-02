"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useAuth } from "../context/AuthContext";
import AuthScreen from "../components/AuthScreen";

const CaseMapCanvas = dynamic(() => import("../components/CaseMapCanvas"), { ssr: false });

// Fallback Mock Data (used if user details are missing)
const defaultRoleData = {
  student: { name: "Student User", init: "SU", roleLabel: "Student", context: "Student Portal", greeting: "Good afternoon.", sub: "A little progress today is a stronger argument tomorrow." },
  lecturer: { name: "Lecturer User", init: "LU", roleLabel: "Lecturer", context: "Lecturer Portal", greeting: "Good afternoon.", sub: "Manage your marking queue, delegate tasks, and monitor cohort progress." },
  researcher: { name: "Researcher User", init: "RU", roleLabel: "Researcher", context: "Researcher Portal", greeting: "Good afternoon.", sub: "Review your active projects, literature matrix, and authority watchlist." },
  admin: { name: "System Admin", init: "AD", roleLabel: "Admin", context: "Admin Console", greeting: "System Administrator.", sub: "Institutional compliance, user provisioning, and system health overview." }
};

export default function Home() {
  const { user, loading, logout, updateProfile } = useAuth();
  
  // 1. ALL HOOKS MUST BE AT THE VERY TOP
  const [activeRole, setActiveRole] = useState<"student" | "lecturer" | "researcher" | "admin">("student");
  const [activePage, setActivePage] = useState("overview");
  const [activeTab, setActiveTab] = useState("tab-planner");

  // Pomodoro State
  const [timer, setTimer] = useState(1500);
  const [isRunning, setIsRunning] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Library State
  const [documents, setDocuments] = useState<any[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Case Notes State
  const [notes, setNotes] = useState<any[]>([]);
  const [noteInput, setNoteInput] = useState("");

  // AI Summary State
  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);

  // Flashcard State
  const [flashcards, setFlashcards] = useState<any[]>([]);
  const [flashQuestion, setFlashQuestion] = useState("");
  const [flashAnswer, setFlashAnswer] = useState("");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  // Study Circle State
  const [circles, setCircles] = useState<any[]>([]);
  const [newCircleName, setNewCircleName] = useState("");
  const [newCircleDesc, setNewCircleDesc] = useState("");

  // Advocacy Lab State
  const [advocacyChat, setAdvocacyChat] = useState<{role: string, content: string}[]>([
    { role: "assistant", content: "The High Court is now in session. Counsel, present your oral submission — I will put to you a question of procedure." }
  ]);
  const [advocacyInput, setAdvocacyInput] = useState("");
  const [advocacyTyping, setAdvocacyTyping] = useState(false);

  // AI Chat State
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<{role: string, content: string, sources?: any[]}[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  // Research Projects State
  const [projects, setProjects] = useState<any[]>([]);
  const [newProjTitle, setNewProjTitle] = useState("");
  const [newProjDesc, setNewProjDesc] = useState("");

  // Writing Studio State
  const [drafts, setDrafts] = useState<any[]>([]);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftType, setDraftType] = useState("IRAC / ILAC problem answer");
  const [draftContent, setDraftContent] = useState("");

  // Portfolio State
  const [portfolioStats, setPortfolioStats] = useState<any>(null);

  // Student Profile State
  const [profileForm, setProfileForm] = useState<any>({
    institution: "",
    programme: "",
    yearOfStudy: "",
    courses: "",
    researchInterests: "",
    academicGoals: "",
    learningPreferences: "",
  });

  // Sync logged-in user's role with the dashboard view
  useEffect(() => {
    if (user) {
      setActiveRole(user.role.toLowerCase() as "student" | "lecturer" | "researcher" | "admin");
    }
  }, [user]);

  // Populate profile form from logged-in user
  useEffect(() => {
    if (user) {
      setProfileForm({
        institution: user.institution || "",
        programme: user.programme || "",
        yearOfStudy: user.yearOfStudy || "",
        courses: user.courses || "",
        researchInterests: user.researchInterests || "",
        academicGoals: user.academicGoals || "",
        learningPreferences: user.learningPreferences || "",
      });
    }
  }, [user]);

  // Pomodoro Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    } else if (timer === 0) {
      setIsRunning(false);
      setToastMsg("Focus session complete! Take a break.");
      setTimeout(() => setToastMsg(""), 2600);
    }
    return () => clearInterval(interval);
  }, [isRunning, timer]);

  // Fetch Library Documents Effect
  useEffect(() => {
    if (activePage === "library") {
      const token = localStorage.getItem("sheriahub_token");
      fetch("http://localhost:3001/api/v1/library/documents", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setDocuments(data.documents || []))
        .catch(err => console.error("Error fetching docs", err));
    }
  }, [activePage]);

  // Fetch Projects Effect
  useEffect(() => {
    if (activePage === "projects") {
      const token = localStorage.getItem("sheriahub_token");
      fetch("http://localhost:3001/api/v1/projects", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setProjects(data.projects || []))
        .catch(err => console.error(err));
    }
  }, [activePage]);

  // Fetch Drafts Effect
  useEffect(() => {
    if (activePage === "writing") {
      const token = localStorage.getItem("sheriahub_token");
      fetch("http://localhost:3001/api/v1/drafts", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setDrafts(data.drafts || []))
        .catch(err => console.error(err));
    }
  }, [activePage]);

  // Fetch Portfolio Stats Effect
  useEffect(() => {
    if (activePage === "portfolio") {
      const token = localStorage.getItem("sheriahub_token");
      fetch("http://localhost:3001/api/v1/portfolio/stats", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setPortfolioStats(data.stats))
        .catch(err => console.error(err));
    }
  }, [activePage]);

  // Fetch Case Notes for the selected document
  useEffect(() => {
    if (selectedDoc?.id) {
      const token = localStorage.getItem("sheriahub_token");
      fetch(`http://localhost:3001/api/v1/notes/${selectedDoc.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setNotes(data.notes || []))
        .catch(err => console.error(err));
    } else {
      setNotes([]);
    }
  }, [selectedDoc?.id]);

  // Generate AI Summary for the selected document
  useEffect(() => {
    if (!selectedDoc?.id) {
      setSummary("");
      return;
    }
    const token = localStorage.getItem("sheriahub_token");
    setIsSummarizing(true);
    setSummary("");
    fetch("http://localhost:3001/api/v1/ai/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        query: `Summarize the key legal principles of this case: ${selectedDoc.title}${selectedDoc.citation ? ` (${selectedDoc.citation})` : ""}`
      })
    })
      .then(res => res.json())
      .then(data => setSummary(data.answer || "No summary available."))
      .catch(() => setSummary("Could not generate a summary. Is the AI worker running?"))
      .finally(() => setIsSummarizing(false));
  }, [selectedDoc?.id]);

  // Fetch Flashcards Effect
  useEffect(() => {
    if (activePage === "learning-studio") {
      const token = localStorage.getItem("sheriahub_token");
      fetch("http://localhost:3001/api/v1/flashcards", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setFlashcards(data.flashcards || []))
        .catch(err => console.error(err));
    }
  }, [activePage]);

  // Fetch Study Circles Effect
  useEffect(() => {
    if (activePage === "circles") {
      const token = localStorage.getItem("sheriahub_token");
      fetch("http://localhost:3001/api/v1/circles", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setCircles(data.circles || []))
        .catch(err => console.error(err));
    }
  }, [activePage]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2600);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const switchRole = (role: "student" | "lecturer" | "researcher" | "admin") => {
    setActiveRole(role);
    setActivePage("overview");
  };

  const saveProfile = async () => {
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch("http://localhost:3001/api/v1/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(profileForm)
      });
      if (!res.ok) {
        showToast("Failed to save profile.");
        return;
      }
      showToast("Profile saved.");
    } catch (err) {
      console.error(err);
      showToast("Failed to save profile.");
    }
  };

  const createFlashcard = async () => {
    if (!flashQuestion.trim() || !flashAnswer.trim()) return;
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch("http://localhost:3001/api/v1/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ question: flashQuestion, answer: flashAnswer })
      });
      const data = await res.json();
      if (res.ok) {
        setFlashcards([data.flashcard, ...flashcards]);
        setFlashQuestion("");
        setFlashAnswer("");
        showToast("Flashcard added.");
      }
    } catch (err) {
      console.error(err);
      showToast("Error adding flashcard.");
    }
  };

  const toggleReveal = (id: string) => setRevealed(prev => ({ ...prev, [id]: !prev[id] }));

  const createCircle = async () => {
    if (!newCircleName.trim()) return;
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch("http://localhost:3001/api/v1/circles", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newCircleName, description: newCircleDesc })
      });
      const data = await res.json();
      if (res.ok) {
        setCircles([data.circle, ...circles]);
        setNewCircleName("");
        setNewCircleDesc("");
        showToast("Circle created.");
      }
    } catch (err) {
      console.error(err);
      showToast("Error creating circle.");
    }
  };

  const openDocument = (doc: any) => {
    setSelectedDoc(doc);
    setActivePage("workspace"); // Jump to Research Desk
  };

  const saveNote = async () => {
    if (!noteInput.trim() || !selectedDoc?.id) return;
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch("http://localhost:3001/api/v1/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ documentId: selectedDoc.id, content: noteInput })
      });
      const data = await res.json();
      if (res.ok) {
        setNotes([data.note, ...notes]);
        setNoteInput("");
        showToast("Note saved.");
      } else {
        showToast("Failed to save note.");
      }
    } catch (err) {
      console.error(err);
      showToast("Error saving note.");
    }
  };

  const createProject = async () => {
    if (!newProjTitle.trim()) return;
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch("http://localhost:3001/api/v1/projects", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ title: newProjTitle, description: newProjDesc })
      });
      const data = await res.json();
      if (res.ok) {
        setProjects([data.project, ...projects]);
        setNewProjTitle("");
        setNewProjDesc("");
        showToast("Project created successfully!");
      }
    } catch (err) {
      console.error(err);
      showToast("Error creating project.");
    }
  };

  const saveDraft = async () => {
    if (!draftTitle.trim() || !draftContent.trim()) return;
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch("http://localhost:3001/api/v1/drafts", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ title: draftTitle, draftType, content: draftContent })
      });
      const data = await res.json();
      if (res.ok) {
        setDrafts([data.draft, ...drafts]);
        setDraftTitle("");
        setDraftContent("");
        showToast("Draft saved successfully!");
      }
    } catch (err) {
      console.error(err);
      showToast("Error saving draft.");
    }
  };

  const sendMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg = { role: "user", content: chatInput };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput("");
    setIsTyping(true);

    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch("http://localhost:3001/api/v1/ai/chat", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ query: userMsg.content })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setChatHistory(prev => [...prev, { 
          role: "assistant", 
          content: data.answer, 
          sources: data.sources 
        }]);
      } else {
        setChatHistory(prev => [...prev, { role: "assistant", content: "Sorry, I encountered an error." }]);
      }
    } catch (err) {
      console.error(err);
      setChatHistory(prev => [...prev, { role: "assistant", content: "Network error. Is the backend running?" }]);
    } finally {
      setIsTyping(false);
    }
  };

  const sendAdvocacy = async () => {
    if (!advocacyInput.trim()) return;
    const userMsg = { role: "user", content: advocacyInput };
    setAdvocacyChat(prev => [...prev, userMsg]);
    setAdvocacyInput("");
    setAdvocacyTyping(true);

    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch("http://localhost:3001/api/v1/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          query: `Act as a Kenyan High Court Judge. The user is a student presenting an oral submission. Ask them a tough procedural question. The student's submission: ${userMsg.content}`
        })
      });

      const data = await res.json();
      if (res.ok) {
        setAdvocacyChat(prev => [...prev, { role: "assistant", content: data.answer }]);
      } else {
        setAdvocacyChat(prev => [...prev, { role: "assistant", content: "Sorry, I encountered an error." }]);
      }
    } catch (err) {
      console.error(err);
      setAdvocacyChat(prev => [...prev, { role: "assistant", content: "Network error. Is the backend running?" }]);
    } finally {
      setAdvocacyTyping(false);
    }
  };

  // 2. EARLY RETURNS (MUST BE BELOW ALL HOOKS)
  if (loading) {
    return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--paper)", color: "var(--slate)" }}>Loading SheriaHub...</div>;
  }

  if (!user) {
    return <AuthScreen />;
  }

  // Generate dynamic user data
  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
  };

  const currentRole = {
    ...defaultRoleData[activeRole],
    name: user.name,
    init: getInitials(user.name),
    greeting: `Good afternoon, ${user.name.split(" ")[0]}.`
  };

  return (
    <div className="app">
      {/* SIDEBAR */}
      <aside className={`sidebar ${activePage !== "" ? "" : ""}`}>
        <div className="brand">
          <div className="brand-mark">§</div>
          <div>
            <div className="brand-name">SheriaHub</div>
            <small>Law school, organised.</small>
          </div>
        </div>

        <div className="nav-groups">
          {/* STUDENT NAV */}
          {activeRole === "student" && (
            <>
              <div className="nav-group">
                <p className="nav-label">Workspace</p>
                <nav className="nav">
                  <button className={activePage === "overview" ? "active" : ""} onClick={() => setActivePage("overview")}><span className="ico">⌂</span>Overview</button>
                  <button className={activePage === "student-profile" ? "active" : ""} onClick={() => setActivePage("student-profile")}><span className="ico">◔</span>Student Profile</button>
                  <button className={activePage === "learning-studio" ? "active" : ""} onClick={() => setActivePage("learning-studio")}><span className="ico">▦</span>Learning Studio</button>
                  <button className={activePage === "workspace" ? "active" : ""} onClick={() => setActivePage("workspace")}><span className="ico">▣</span>Research Desk</button>
                  <button className={activePage === "library" ? "active" : ""} onClick={() => setActivePage("library")}><span className="ico">▤</span>Legal Library</button>
                  <button className={activePage === "visual-cases" ? "active" : ""} onClick={() => setActivePage("visual-cases")}><span className="ico">⌘</span>Visual Case Maps</button>
                  <button className={activePage === "assistant" ? "active" : ""} onClick={() => setActivePage("assistant")}><span className="ico">◉</span>AI Companion</button>
                </nav>
              </div>
              <div className="nav-group">
                <p className="nav-label">Tools</p>
                <nav className="nav">
                  <button className={activePage === "projects" ? "active" : ""} onClick={() => setActivePage("projects")}><span className="ico">◇</span>Research Projects</button>
                  <button className={activePage === "writing" ? "active" : ""} onClick={() => setActivePage("writing")}><span className="ico">✎</span>Writing Studio</button>
                  <button className={activePage === "advocacy" ? "active" : ""} onClick={() => setActivePage("advocacy")}><span className="ico">⚖</span>Advocacy Lab</button>
                  <button className={activePage === "circles" ? "active" : ""} onClick={() => setActivePage("circles")}><span className="ico">♧</span>Academic Circles</button>
                  <button className={activePage === "updates" ? "active" : ""} onClick={() => setActivePage("updates")}><span className="ico">◷</span>Legal Updates</button>
                  <button className={activePage === "portfolio" ? "active" : ""} onClick={() => setActivePage("portfolio")}><span className="ico">▥</span>My Portfolio</button>
                </nav>
              </div>
            </>
          )}

          {/* LECTURER NAV */}
          {activeRole === "lecturer" && (
            <>
              <div className="nav-group">
                <p className="nav-label">Faculty</p>
                <nav className="nav">
                  <button className={activePage === "overview" ? "active" : ""} onClick={() => setActivePage("overview")}><span className="ico">⌂</span>Overview</button>
                  <button className={activePage === "lecturer-profile" ? "active" : ""} onClick={() => setActivePage("lecturer-profile")}><span className="ico">◔</span>Lecturer Profile</button>
                  <button className={activePage === "lecturer" ? "active" : ""} onClick={() => setActivePage("lecturer")}><span className="ico">▦</span>Lecturer Workspace</button>
                  <button className={activePage === "researcher" ? "active" : ""} onClick={() => setActivePage("researcher")}><span className="ico">✦</span>Researcher Workspace</button>
                </nav>
              </div>
              <div className="nav-group">
                <p className="nav-label">Resources</p>
                <nav className="nav">
                  <button className={activePage === "library" ? "active" : ""} onClick={() => setActivePage("library")}><span className="ico">▤</span>Legal Library</button>
                  <button className={activePage === "circles" ? "active" : ""} onClick={() => setActivePage("circles")}><span className="ico">♧</span>Academic Circles</button>
                </nav>
              </div>
            </>
          )}

          {/* RESEARCHER NAV */}
          {activeRole === "researcher" && (
            <>
              <div className="nav-group">
                <p className="nav-label">Research</p>
                <nav className="nav">
                  <button className={activePage === "overview" ? "active" : ""} onClick={() => setActivePage("overview")}><span className="ico">⌂</span>Overview</button>
                  <button className={activePage === "researcher-profile" ? "active" : ""} onClick={() => setActivePage("researcher-profile")}><span className="ico">◔</span>Researcher Profile</button>
                  <button className={activePage === "learning-studio" ? "active" : ""} onClick={() => setActivePage("learning-studio")}><span className="ico">▦</span>Learning Studio</button>
                  <button className={activePage === "workspace" ? "active" : ""} onClick={() => setActivePage("workspace")}><span className="ico">▣</span>Research Desk</button>
                  <button className={activePage === "library" ? "active" : ""} onClick={() => setActivePage("library")}><span className="ico">▤</span>Legal Library</button>
                  <button className={activePage === "visual-cases" ? "active" : ""} onClick={() => setActivePage("visual-cases")}><span className="ico">⌘</span>Visual Case Maps</button>
                  <button className={activePage === "assistant" ? "active" : ""} onClick={() => setActivePage("assistant")}><span className="ico">◉</span>AI Companion</button>
                </nav>
              </div>
              <div className="nav-group">
                <p className="nav-label">Tools</p>
                <nav className="nav">
                  <button className={activePage === "projects" ? "active" : ""} onClick={() => setActivePage("projects")}><span className="ico">◇</span>Research Projects</button>
                  <button className={activePage === "writing" ? "active" : ""} onClick={() => setActivePage("writing")}><span className="ico">✎</span>Writing Studio</button>
                  <button className={activePage === "updates" ? "active" : ""} onClick={() => setActivePage("updates")}><span className="ico">◷</span>Legal Updates</button>
                </nav>
              </div>
            </>
          )}

          {/* ADMIN NAV */}
          {activeRole === "admin" && (
            <div className="nav-group">
              <p className="nav-label">System</p>
              <nav className="nav">
                <button className={activePage === "overview" ? "active" : ""} onClick={() => setActivePage("overview")}><span className="ico">⌂</span>Admin Overview</button>
                <button className={activePage === "admin-membership" ? "active" : ""} onClick={() => setActivePage("admin-membership")}><span className="ico">⚙</span>Membership &amp; Permissions</button>
                <button className={activePage === "admin-compliance" ? "active" : ""} onClick={() => setActivePage("admin-compliance")}><span className="ico">◷</span>Compliance &amp; Audit</button>
              </nav>
            </div>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="dev-credit">Developed by <strong>I&amp;I Solutions</strong></div>
          <div className="profile-mini">
            <div className="avatar">{currentRole.init}</div>
            <div>
              <strong style={{ color: "#fff" }}>{currentRole.name}</strong><br />
              <span>{currentRole.roleLabel}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-toggle" onClick={() => {}}>☰</button>
            <div className="search">
              <input 
                placeholder="Search cases, statutes…" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setActivePage("library");
                    showToast(`Searching library for "${searchQuery}"...`);
                  }
                }}
              />
            </div>
          </div>
          <div className="top-actions">
            <div className="role-switcher">
              <button className={activeRole === "student" ? "active" : ""} onClick={() => switchRole("student")}>Student</button>
              <button className={activeRole === "lecturer" ? "active" : ""} onClick={() => switchRole("lecturer")}>Lecturer</button>
              <button className={activeRole === "researcher" ? "active" : ""} onClick={() => switchRole("researcher")}>Researcher</button>
              <button className={activeRole === "admin" ? "active" : ""} onClick={() => switchRole("admin")}>Admin</button>
            </div>
            <button onClick={logout} className="pill-btn" style={{ border: "none", background: "transparent", color: "var(--slate)", cursor: "pointer", marginLeft: "10px" }}>Log out</button>
            <div className="avatar" style={{ marginLeft: "10px" }}>{currentRole.init}</div>
          </div>
        </header>

        <div className="content">
          
          {/* ================= OVERVIEW DASHBOARD ================= */}
          {activePage === "overview" && (
            <section className="page active">
              <div className="welcome">
                <div>
                  <div className="eyebrow">{currentRole.context}</div>
                  <h1>{currentRole.greeting}</h1>
                  <p>{currentRole.sub}</p>
                </div>
              </div>

              {activeRole === "student" && (
                <>
                  <div className="stats">
                    <div className="stat"><div className="stat-top">Study time today</div><strong>2h 35m</strong><small>+35 min from yesterday</small></div>
                    <div className="stat"><div className="stat-top">Cases reviewed</div><strong>08</strong><small>4 more to reach goal</small></div>
                    <div className="stat"><div className="stat-top">Study streak</div><strong>06 days</strong><small>Consistency is building</small></div>
                    <div className="stat"><div className="stat-top">Flashcards due</div><strong>24</strong><small>Across 3 law units</small></div>
                  </div>
                  <div className="grid-main">
                    <div className="panel">
                      <div className="panel-head"><h2>Today's schedule</h2></div>
                      <div className="task"><span>Constitutional Law — Reading block</span><strong>09:00 AM</strong></div>
                      <div className="task"><span>Evidence Law — Case review</span><strong>11:00 AM</strong></div>
                      <div className="task"><span>Moot court practice</span><strong>02:30 PM</strong></div>
                    </div>
                    <div className="panel">
                      <div className="panel-head"><h2>Revision Queue</h2><span className="tag urgent">24 due</span></div>
                      <div className="task"><span>Constitutional Law</span><strong>09 cards</strong></div>
                      <div className="task"><span>Law of Evidence</span><strong>08 cards</strong></div>
                      <button className="primary" style={{ width: "100%", marginTop: "10px" }} onClick={() => setActivePage("learning-studio")}>Go to Learning Studio →</button>
                    </div>
                  </div>
                </>
              )}

              {activeRole === "lecturer" && (
                <>
                  <div className="stats">
                    <div className="stat"><div className="stat-top">Active Courses</div><strong>03</strong><small>Constitutional · Evidence · Contract</small></div>
                    <div className="stat"><div className="stat-top">Cohorts</div><strong>05</strong><small>LLB Year 2 &amp; 3</small></div>
                    <div className="stat"><div className="stat-top">Submissions to Mark</div><strong>17</strong><small>Evidence CAT · due Friday</small></div>
                    <div className="stat"><div className="stat-top">Delegated Tasks</div><strong>04</strong><small>Assigned to TA</small></div>
                  </div>
                  <div className="grid-main">
                    <div className="panel">
                      <div className="panel-head"><h2>Courses &amp; Cohorts</h2></div>
                      <div className="task"><span>Constitutional Law · LLB Year 3</span><span className="tag">Reading list shared</span></div>
                      <div className="task"><span>Law of Evidence · LLB Year 2</span><span className="tag urgent">Marking · 17</span></div>
                    </div>
                    <div className="panel">
                      <div className="panel-head"><h2>Assessment Pipeline</h2></div>
                      <div className="task"><span>Evidence CAT · rubric marking</span><span className="tag urgent">Due Fri</span></div>
                      <div className="task"><span>Moot skeleton · feedback</span><span className="tag">Due Mon</span></div>
                      <button className="primary" style={{ width: "100%", marginTop: "10px" }} onClick={() => setActivePage("lecturer")}>Open Marking Queue →</button>
                    </div>
                  </div>
                </>
              )}

              {activeRole === "researcher" && (
                <>
                  <div className="stats">
                    <div className="stat"><div className="stat-top">Active Projects</div><strong>04</strong><small>2 drafting · 2 researching</small></div>
                    <div className="stat"><div className="stat-top">Saved Authorities</div><strong>146</strong><small>Across all projects</small></div>
                    <div className="stat"><div className="stat-top">New Authorities</div><strong>12</strong><small>This week on watchlist</small></div>
                    <div className="stat"><div className="stat-top">Open Questions</div><strong>08</strong><small>Awaiting verification</small></div>
                  </div>
                  <div className="grid-main">
                    <div className="panel">
                      <div className="panel-head"><h2>Active Research Projects</h2></div>
                      <div className="task"><span>Judicial review of administrative action</span><span className="tag">Drafting</span></div>
                      <div className="task"><span>Devolution &amp; county fiscal autonomy</span><span className="tag">Researching</span></div>
                    </div>
                    <div className="panel">
                      <div className="panel-head"><h2>Authority Watchlist</h2></div>
                      <div className="task"><span>Supreme Court · 4 new decisions</span><span className="tag good">Verified</span></div>
                      <div className="task"><span>Civil Procedure (Amendment) Rules</span><span className="tag good">Official</span></div>
                      <button className="primary" style={{ width: "100%", marginTop: "10px" }} onClick={() => setActivePage("researcher-profile")}>Open Research Matrix →</button>
                    </div>
                  </div>
                </>
              )}

              {activeRole === "admin" && (
                <>
                  <div className="stats">
                    <div className="stat"><div className="stat-top">Active Users</div><strong>1,284</strong><small>Across 2 institutions</small></div>
                    <div className="stat"><div className="stat-top">Courses Live</div><strong>42</strong><small>LLB · KSL CLE · PG</small></div>
                    <div className="stat"><div className="stat-top">Pending Permissions</div><strong>06</strong><small>2 librarian requests</small></div>
                    <div className="stat"><div className="stat-top">Audit Events (24h)</div><strong>318</strong><small>All within policy</small></div>
                  </div>
                  <div className="grid-main">
                    <div className="panel">
                      <div className="panel-head"><h2>Membership &amp; Permissions</h2></div>
                      <div className="task"><span>New students · LLB Year 1</span><strong>128 pending</strong></div>
                      <div className="task"><span>Librarian access requests</span><strong>02</strong></div>
                      <button className="primary" style={{ width: "100%", marginTop: "10px" }} onClick={() => setActivePage("admin-membership")}>Manage Users →</button>
                    </div>
                    <div className="panel">
                      <div className="panel-head"><h2>System Health</h2></div>
                      <div className="task"><span>Database Sync</span><span className="tag good">Healthy</span></div>
                      <div className="task"><span>Kenya DPA Compliance</span><span className="tag good">Active</span></div>
                      <button className="primary" style={{ width: "100%", marginTop: "10px" }} onClick={() => setActivePage("admin-compliance")}>View Audit Logs →</button>
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {/* ================= SEPARATED PROFILES ================= */}
          {activePage === "student-profile" && (
            <section className="page active">
              <div className="eyebrow">Student Workspace</div>
              <h1 className="page-title">Student Profile</h1>
              <p className="page-desc">Manage your academic identity, view your current standing, and control your data privacy.</p>
              <div className="mock-area" style={{ marginTop: "20px" }}>
                <div style={{ display: "flex", gap: "14px", alignItems: "center", marginBottom: "14px" }}>
                  <div className="avatar lg">{currentRole.init}</div>
                  <div>
                    <strong style={{ font: "18px Georgia,serif" }}>{currentRole.name}</strong>
                    <p style={{ margin: "2px 0", color: "var(--slate)", fontSize: "11.5px" }}>
                      {[profileForm.programme, profileForm.institution, profileForm.yearOfStudy].filter(Boolean).join(" · ") || "Complete your profile below."}
                    </p>
                    <span className="trust-badge verified">Verified institution</span>
                  </div>
                </div>
                <div className="sk-grid">
                  <div className="sk-card">
                    <h4>Institution</h4>
                    <input className="mock-input" value={profileForm.institution} onChange={(e) => setProfileForm({ ...profileForm, institution: e.target.value })} placeholder="University of Nairobi" />
                  </div>
                  <div className="sk-card">
                    <h4>Programme</h4>
                    <input className="mock-input" value={profileForm.programme} onChange={(e) => setProfileForm({ ...profileForm, programme: e.target.value })} placeholder="LLB" />
                  </div>
                  <div className="sk-card">
                    <h4>Year of study</h4>
                    <input className="mock-input" value={profileForm.yearOfStudy} onChange={(e) => setProfileForm({ ...profileForm, yearOfStudy: e.target.value })} placeholder="Year 3" />
                  </div>
                  <div className="sk-card">
                    <h4>Courses &amp; units</h4>
                    <textarea className="mock-input" rows={2} value={profileForm.courses} onChange={(e) => setProfileForm({ ...profileForm, courses: e.target.value })} placeholder="Constitutional Law · Evidence · Civil Procedure" />
                  </div>
                  <div className="sk-card">
                    <h4>Research interests</h4>
                    <textarea className="mock-input" rows={2} value={profileForm.researchInterests} onChange={(e) => setProfileForm({ ...profileForm, researchInterests: e.target.value })} placeholder="Constitutional review · judicial independence" />
                  </div>
                  <div className="sk-card">
                    <h4>Academic goals</h4>
                    <textarea className="mock-input" rows={2} value={profileForm.academicGoals} onChange={(e) => setProfileForm({ ...profileForm, academicGoals: e.target.value })} placeholder="Complete third-year moots" />
                  </div>
                  <div className="sk-card">
                    <h4>Learning preferences</h4>
                    <textarea className="mock-input" rows={2} value={profileForm.learningPreferences} onChange={(e) => setProfileForm({ ...profileForm, learningPreferences: e.target.value })} placeholder="Serif reading mode · spaced repetition" />
                  </div>
                  <div className="sk-card">
                    <h4>Privacy &amp; data controls</h4>
                    <p>Voice recording: explicit consent only · notes private by default.</p>
                  </div>
                </div>
                <button className="primary" style={{ marginTop: "16px" }} onClick={saveProfile}>Save changes</button>
              </div>
            </section>
          )}

          {activePage === "researcher-profile" && (
            <section className="page active">
              <div className="eyebrow">Advanced Research Workspace</div>
              <h1 className="page-title">Researcher Profile</h1>
              <p className="page-desc">Organise literature, methodology, and authority monitoring for advanced legal research.</p>
              <div className="mock-area" style={{ marginTop: "20px" }}>
                <div style={{ display: "flex", gap: "14px", alignItems: "center", marginBottom: "14px" }}>
                  <div className="avatar lg">{currentRole.init}</div>
                  <div><strong style={{ font: "18px Georgia,serif" }}>{currentRole.name}</strong><p style={{ margin: "2px 0", color: "var(--slate)", fontSize: "11.5px" }}>Postgraduate Researcher · Constitutional Law</p><span className="trust-badge verified">Verified Scholar</span></div>
                </div>
                <h3>Literature Matrix</h3>
                <div className="task"><span>Doctrinal Review</span><span className="tag">Reviewed</span></div>
                <div className="task"><span>Comparative Analysis · Kenya / Uganda / South Africa</span><span className="tag">In progress</span></div>
                <div className="task"><span>Legislative history · 12 amendments</span><span className="tag good">Complete</span></div>
                <button className="primary" style={{ marginTop: "15px" }} onClick={() => showToast("Opening Citation Manager")}>Open Citation Manager</button>
              </div>
            </section>
          )}

          {/* ================= LEARNING STUDIO ================= */}
          {activePage === "learning-studio" && (
            <section className="page active">
              <div className="eyebrow">My Academic Portfolio</div>
              <h1 className="page-title">Learning Studio</h1>
              <p className="page-desc">Track your progress, maintain your streaks, and focus with the Pomodoro technique.</p>

              <div className="kuse-dashboard" style={{ marginTop: "20px" }}>
                <div className="quote-banner">"Learning never exhausts the mind." — Leonardo da Vinci</div>
                <div className="kuse-stats">
                  <div className="k-stat purple"><h2>24</h2><span>Total Topics</span></div>
                  <div className="k-stat pink"><h2>08</h2><span>Completed</span></div>
                  <div className="k-stat blue"><h2>2.5h</h2><span>Study Hours</span></div>
                  <div className="k-stat green"><h2>33%</h2><span>Completion Rate</span></div>
                </div>
                <div className="streak-banner"><span>🔥</span> 7 Day Streak</div>
                <div className="kuse-row">
                  <div className="weekly-calendar">
                    <h3>Weekly Calendar</h3>
                    <div className="calendar-grid">
                      <div className="cal-day"><small>Sun</small>18</div>
                      <div className="cal-day"><small>Mon</small>19</div>
                      <div className="cal-day"><small>Tue</small>20</div>
                      <div className="cal-day today"><small>Wed</small>21</div>
                      <div className="cal-day"><small>Thu</small>22</div>
                      <div className="cal-day"><small>Fri</small>23</div>
                      <div className="cal-day"><small>Sat</small>24</div>
                    </div>
                  </div>
                  <div className="pomodoro-box">
                    <h4>Focus Session</h4>
                    <div className="timer-display">{formatTime(timer)}</div>
                    <div className="timer-controls">
                      <button onClick={() => setIsRunning(true)}>▶ Start</button>
                      <button onClick={() => setIsRunning(false)}>⏸ Pause</button>
                      <button onClick={() => { setIsRunning(false); setTimer(1500); }}>↻ Reset</button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="tab-row">
                <button className={activeTab === "tab-planner" ? "active" : ""} onClick={() => setActiveTab("tab-planner")}>Planner</button>
                <button className={activeTab === "tab-flash" ? "active" : ""} onClick={() => setActiveTab("tab-flash")}>Flashcards</button>
                <button className={activeTab === "tab-assess" ? "active" : ""} onClick={() => setActiveTab("tab-assess")}>Assessments</button>
                <button className={activeTab === "tab-media" ? "active" : ""} onClick={() => setActiveTab("tab-media")}>Study Media</button>
              </div>

              <div className={`tab-panel ${activeTab === "tab-planner" ? "active" : ""}`}>
                <div className="mock-area">
                  <h3>Upcoming Academic Milestones</h3>
                  <div className="task"><span>Evidence Law · CAT revision</span><span className="tag urgent">In 4 days</span></div>
                  <div className="task"><span>Moot skeleton argument submission</span><span className="tag">In 9 days</span></div>
                  <div className="task"><span>Constitutional Law · reading target</span><span className="tag">Today</span></div>
                </div>
              </div>

              <div className={`tab-panel ${activeTab === "tab-flash" ? "active" : ""}`}>
                <div className="mock-area">
                  <h3>Add a flashcard</h3>
                  <input className="mock-input" placeholder="Question (e.g. What is constitutional supremacy?)" value={flashQuestion} onChange={(e) => setFlashQuestion(e.target.value)} />
                  <textarea className="mock-input" rows={3} placeholder="Answer" value={flashAnswer} onChange={(e) => setFlashAnswer(e.target.value)} />
                  <button className="primary" onClick={createFlashcard}>Add Flashcard</button>
                </div>

                {flashcards.length === 0 ? (
                  <div className="mock-area"><p style={{ color: "var(--slate)" }}>No flashcards yet. Add your first one above.</p></div>
                ) : (
                  flashcards.map((card: any, idx: number) => (
                    <div className="mock-area" key={card.id}>
                      <div className="eyebrow">Card {idx + 1} of {flashcards.length}</div>
                      <h3 style={{ marginTop: "12px" }}>{card.question}</h3>
                      {revealed[card.id] ? (
                        <p style={{ padding: "14px", background: "var(--accent-soft)", borderRadius: "10px", color: "#3d556b" }}>{card.answer}</p>
                      ) : null}
                      <button className="primary" onClick={() => toggleReveal(card.id)}>
                        {revealed[card.id] ? "Hide answer" : "Reveal answer"}
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className={`tab-panel ${activeTab === "tab-assess" ? "active" : ""}`}>
                <div className="mock-area">
                  <h3>Start a practice session</h3>
                  <select className="mock-input"><option>Constitutional Law</option><option>Law of Evidence</option></select>
                  <select className="mock-input"><option>Problem question · 30 minutes</option><option>Case note · 20 minutes</option></select>
                  <button className="primary" onClick={() => showToast("Practice session selected.")}>Create practice session →</button>
                </div>
              </div>

              <div className={`tab-panel ${activeTab === "tab-media" ? "active" : ""}`}>
                <div className="mock-area">
                  <h3>Study Media</h3>
                  <div className="media-player">
                    <button className="play" onClick={() => showToast("Soundscape toggled.")}>▶</button>
                    <div><strong>Nairobi Library Ambience</strong><small>Offline soundscape · Ready to play</small></div>
                    <div className="wave">▂ ▄ ▆ ▃ ▅ ▂</div>
                  </div>
                  <input className="mock-input" placeholder="Paste a YouTube video or playlist URL" style={{ marginTop: "10px" }} />
                  <button className="pill-btn" onClick={() => showToast("YouTube embedding pending.")}>Add YouTube media</button>
                </div>
              </div>
            </section>
          )}

          {/* ================= SHARED TOOLS ================= */}
          {activePage === "workspace" && (
            <section className="page active">
              <div className="eyebrow">Pillar 3 · Advanced legal research workspace</div>
              <h1 className="page-title">Research Desk</h1>
              <p className="page-desc">A resizable, collapsible three-panel workspace: navigator, document canvas, and intelligence assistant.</p>
              <div className="workspace-grid">
                <aside className="workspace-pane">
                  <h3>Navigator</h3>
                  <div className="doc-line active">
                    <span>▸ {selectedDoc ? selectedDoc.title : "No document selected"}</span>
                    <span className="trust-badge verified">Selected</span>
                  </div>
                </aside>
                <article className="workspace-pane" style={{ overflowY: "auto", maxHeight: "600px" }}>
                  {selectedDoc ? (
                    <>
                      <h3>{selectedDoc.title}</h3>
                      <p style={{ fontSize: "12px", color: "var(--slate)", margin: "0 0 16px", fontWeight: 600 }}>
                        {selectedDoc.citation || "No citation"}{selectedDoc.court ? ` · ${selectedDoc.court}` : ""}
                      </p>
                      <a
                        href={selectedDoc.sourceUrl || `https://new.kenyalaw.org/search/?q=${encodeURIComponent(selectedDoc.title)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="primary"
                        style={{ display: "inline-block", width: "100%", textAlign: "center", padding: "14px 18px", fontSize: "14px", textDecoration: "none", marginBottom: "20px" }}
                      >
                        Read Full Judgment on Kenya Law ↗
                      </a>
                      <div style={{ borderTop: "1px solid var(--silver)", paddingTop: "16px" }}>
                        <h3>AI Summary</h3>
                        {isSummarizing ? (
                          <p style={{ color: "var(--slate)", fontSize: "12.5px" }}>Generating summary…</p>
                        ) : (
                          <p style={{ fontSize: "13px", lineHeight: "1.7", color: "var(--ink)", whiteSpace: "pre-wrap" }}>{summary || "No summary generated yet."}</p>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <h3>Document canvas</h3>
                      <p style={{ color: "var(--slate)" }}>
                        Select a case from the Legal Library to read it here.
                      </p>
                    </>
                  )}
                </article>
                <aside className="workspace-pane" style={{ overflowY: "auto" }}>
                  <h3>Intelligence assistant</h3>
                  <p><span className="mode-badge">Research</span></p>
                  <p>Article 165 confers the High Court supervisory jurisdiction over subordinate courts and tribunals.</p>
                  <button className="pill-btn" onClick={() => setActivePage("assistant")}>Ask AI Companion</button>

                  <div style={{ borderTop: "1px solid var(--silver)", marginTop: "16px", paddingTop: "14px" }}>
                    <h3>Case Notes</h3>
                    {!selectedDoc ? (
                      <p style={{ color: "var(--slate)" }}>Select a case from the Legal Library to add notes.</p>
                    ) : (
                      <>
                        <textarea
                          className="mock-input"
                          rows={3}
                          placeholder="Add a note about this case…"
                          value={noteInput}
                          onChange={(e) => setNoteInput(e.target.value)}
                        />
                        <button className="primary" style={{ width: "100%", marginBottom: "12px" }} onClick={saveNote}>
                          Save Note
                        </button>
                        {notes.length === 0 ? (
                          <p style={{ color: "var(--slate)" }}>No notes yet for this case.</p>
                        ) : (
                          notes.map((note: any) => (
                            <div key={note.id} style={{ background: "var(--accent-soft)", borderRadius: "8px", padding: "10px 12px", marginBottom: "8px" }}>
                              <p style={{ margin: 0, fontSize: "12px", color: "var(--ink)", whiteSpace: "pre-wrap" }}>{note.content}</p>
                              <span style={{ fontSize: "10px", color: "var(--slate)" }}>{new Date(note.createdAt).toLocaleString()}</span>
                            </div>
                          ))
                        )}
                      </>
                    )}
                  </div>
                </aside>
              </div>
            </section>
          )}

          {activePage === "library" && (
            <section className="page active">
              <div className="eyebrow">Pillar 3 · Case &amp; statute library</div>
              <h1 className="page-title">Legal Library</h1>
              <p className="page-desc">Browse Kenyan judgments, legislation and personal study materials with clear trust labels on every source.</p>
              
              <div className="module-hero">
                <div className="eyebrow">Case collection</div>
                <h2>Find the authority behind the argument.</h2>
                <p>Browse landmark decisions by court, subject, year or citation.</p>
              </div>
              
              <div className="mock-area">
                <h3>Recently added</h3>
                {documents.length === 0 ? (
                  <p style={{ color: "var(--slate)" }}>No documents found in the database yet.</p>
                ) : (
                  <div style={{ maxHeight: "560px", overflowY: "auto" }}>
                    {documents
                      .filter((doc: any) => 
                        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        (doc.citation && doc.citation.toLowerCase().includes(searchQuery.toLowerCase()))
                      )
                      .map((doc: any) => (
                        <div 
                          className="doc-line" 
                          key={doc.id} 
                          onClick={() => openDocument(doc)}
                          style={{ cursor: "pointer" }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <strong style={{ color: "var(--accent)", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{doc.title}</strong>
                            <small style={{ color: "var(--slate)", fontSize: "10px" }}>{doc.court} {doc.year ? `· ${doc.year}` : ""} {doc.citation ? `· ${doc.citation}` : ""}</small>
                          </div>
                          <span className="trust-badge verified">{doc.docType}</span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {activePage === "visual-cases" && (
            <section className="page active">
              <div className="eyebrow">Pillar 1 · Visual jurisprudence explorer</div>
              <h1 className="page-title">Visual Case Maps</h1>
              <p className="page-desc">Drag and edit nodes to map out the Issues → Rules → Application → Conclusion of a case. Connect nodes by dragging between their handles.</p>
              <div className="mock-area">
                <h3>Case Map Canvas</h3>
                <CaseMapCanvas />
              </div>
            </section>
          )}

          {activePage === "assistant" && (
            <section className="page active">
              <div className="eyebrow">Pillar 2 · Hybrid AI legal companion</div>
              <h1 className="page-title">AI Companion</h1>
              <p className="page-desc">Ask questions based on the legal documents in your library.</p>
              
              <div className="workspace-grid">
                <aside className="workspace-pane">
                  <h3>Choose a mode</h3>
                  <div className="doc-line active">Research Tutor</div>
                  <div className="doc-line">Academic Supervisor</div>
                </aside>
                
                <div className="workspace-pane" style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ flex: 1, overflowY: "auto", marginBottom: "15px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    {chatHistory.length === 0 ? (
                      <div className="avatar-stage">
                        <div className="ai-avatar">§</div>
                        <strong style={{ font: "19px Georgia,serif" }}>Your Legal Companion</strong>
                        <p>Ask about a case, doctrine, or statute in your library.</p>
                      </div>
                    ) : (
                      chatHistory.map((msg, i) => (
                        <div key={i} style={{ 
                          alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                          background: msg.role === "user" ? "var(--accent)" : "var(--accent-soft)",
                          color: msg.role === "user" ? "#fff" : "var(--ink)",
                          padding: "10px 14px", borderRadius: "10px", maxWidth: "85%", fontSize: "13px", lineHeight: "1.5"
                        }}>
                          <div style={{ whiteSpace: "pre-wrap" }}>{msg.content}</div>
                          
                          {msg.sources && msg.sources.length > 0 && (
                            <div style={{ marginTop: "12px", borderTop: "1px solid var(--silver)", paddingTop: "10px" }}>
                              <p style={{ fontSize: "10px", fontWeight: "bold", textTransform: "uppercase", color: "var(--slate)", margin: "0 0 6px 0" }}>Sources Cited</p>
                              {msg.sources.map((src, idx) => (
                                <div key={idx} style={{ background: "var(--white)", padding: "8px 10px", borderRadius: "6px", marginBottom: "6px", border: "1px solid var(--silver)" }}>
                                  <strong style={{ fontSize: "11px", display: "block", color: "var(--ink)" }}>{src.title}</strong>
                                  <span style={{ fontSize: "10px", color: "var(--slate)" }}>{src.citation}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                    {isTyping && <div style={{ color: "var(--slate)", fontSize: "12px" }}>SheriaHub is thinking...</div>}
                  </div>
                  
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input 
                      className="mock-input" 
                      style={{ margin: 0, flex: 1 }} 
                      placeholder="Ask about a case, doctrine or statute…" 
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    />
                    <button className="primary" onClick={sendMessage} disabled={isTyping}>
                      Send →
                    </button>
                  </div>
                </div>
                
                <aside className="workspace-pane">
                  <h3>Session context</h3>
                  <p><b>Current subject</b><br />Constitutional Law</p>
                  <p><b>Grounding</b><br />Answers are strictly based on your library documents.</p>
                </aside>
              </div>
            </section>
          )}

          {/* DYNAMIC RESEARCH PROJECTS */}
          {activePage === "projects" && (
            <section className="page active">
              <div className="eyebrow">Supporting module · Research notebook</div>
              <h1 className="page-title">Research Projects</h1>
              <p className="page-desc">Organise research questions, source collections, saved authorities, notes, argument maps and drafts by project.</p>
              
              <div className="mock-area" style={{ marginBottom: "20px" }}>
                <h3>Create a New Project</h3>
                <input className="mock-input" placeholder="Project Title (e.g. Devolution & Fiscal Autonomy)" value={newProjTitle} onChange={e => setNewProjTitle(e.target.value)} />
                <input className="mock-input" placeholder="Short Description (Optional)" value={newProjDesc} onChange={e => setNewProjDesc(e.target.value)} />
                <button className="primary" onClick={createProject}>＋ Create Project</button>
              </div>

              <div className="feature-strip" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {projects.length === 0 ? (
                  <p style={{ color: "var(--slate)" }}>No active projects yet. Create one above to get started.</p>
                ) : (
                  projects.map((proj: any) => (
                    <div className="panel" key={proj.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <strong style={{ font: "16px Georgia,serif", display: "block" }}>{proj.title}</strong>
                        <span style={{ fontSize: "12px", color: "var(--slate)" }}>{proj.description || "No description"}</span>
                      </div>
                      <span className="tag good">{proj.status}</span>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {/* DYNAMIC WRITING STUDIO */}
          {activePage === "writing" && (
            <section className="page active">
              <div className="eyebrow">Supporting module · Writing &amp; drafting</div>
              <h1 className="page-title">Writing Studio</h1>
              <p className="page-desc">Structured drafting for IRAC/ILAC answers, case briefs, moot skeleton arguments, memoranda and verified pleadings.</p>
              
              <div className="mock-area" style={{ marginBottom: "20px" }}>
                <h3>Create a New Draft</h3>
                <select className="mock-input" value={draftType} onChange={e => setDraftType(e.target.value)}>
                  <option>IRAC / ILAC problem answer</option>
                  <option>Case brief</option>
                  <option>Moot skeleton argument</option>
                  <option>Legal memorandum</option>
                </select>
                <input className="mock-input" placeholder="Draft title or legal issue" value={draftTitle} onChange={e => setDraftTitle(e.target.value)} />
                <textarea className="mock-input" rows={5} placeholder="Begin with the issue…" value={draftContent} onChange={e => setDraftContent(e.target.value)}></textarea>
                <button className="primary" onClick={saveDraft}>Save Draft</button>
              </div>

              <h3>Your Saved Drafts</h3>
              <div className="feature-strip" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {drafts.length === 0 ? (
                  <p style={{ color: "var(--slate)" }}>No saved drafts yet.</p>
                ) : (
                  drafts.map((draft: any) => (
                    <div className="panel" key={draft.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <strong style={{ font: "16px Georgia,serif", display: "block" }}>{draft.title}</strong>
                        <span style={{ fontSize: "12px", color: "var(--slate)" }}>{draft.draftType}</span>
                      </div>
                      <span className="tag">{new Date(draft.updatedAt).toLocaleDateString()}</span>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {activePage === "advocacy" && (
            <section className="page active">
              <div className="eyebrow">Pillar 4 · Advocacy simulation lab</div>
              <h1 className="page-title">Advocacy Lab</h1>
              <p className="page-desc">Virtual Kenyan courtroom practice. Present your oral submission and face the judge's procedural questions.</p>
              <div className="workspace-grid">
                <aside className="workspace-pane">
                  <h3>Choose a bench</h3>
                  <div className="doc-line">Supreme Court</div>
                  <div className="doc-line active">High Court</div>
                </aside>

                <div className="workspace-pane" style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ flex: 1, overflowY: "auto", marginBottom: "15px", display: "flex", flexDirection: "column", gap: "10px", minHeight: "300px" }}>
                    {advocacyChat.map((msg, i) => (
                      <div key={i} style={{
                        alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                        background: msg.role === "user" ? "var(--accent)" : "var(--accent-soft)",
                        color: msg.role === "user" ? "#fff" : "var(--ink)",
                        padding: "10px 14px", borderRadius: "10px", maxWidth: "85%", fontSize: "13px", lineHeight: "1.5"
                      }}>
                        <div style={{ whiteSpace: "pre-wrap" }}>{msg.content}</div>
                      </div>
                    ))}
                    {advocacyTyping && <div style={{ color: "var(--slate)", fontSize: "12px" }}>The judge is considering…</div>}
                  </div>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      className="mock-input"
                      style={{ margin: 0, flex: 1 }}
                      placeholder="Present your oral submission…"
                      value={advocacyInput}
                      onChange={(e) => setAdvocacyInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && sendAdvocacy()}
                    />
                    <button className="primary" onClick={sendAdvocacy} disabled={advocacyTyping}>
                      Submit →
                    </button>
                  </div>
                </div>

                <aside className="workspace-pane">
                  <h3>Session context</h3>
                  <p><b>Bench</b><br />High Court · Judicial review</p>
                  <p><b>Role</b><br />You are counsel presenting an oral submission.</p>
                </aside>
              </div>
            </section>
          )}

          {activePage === "circles" && (
            <section className="page active">
              <div className="eyebrow">Pillar 7 · Academic collaboration</div>
              <h1 className="page-title">Academic Circles</h1>
              <p className="page-desc">Study groups, reading circles, shared briefs, moot practice rooms, and lecturer-led seminars.</p>
              <div className="mock-area" style={{ marginBottom: "20px" }}>
                <h3>Create a circle</h3>
                <input className="mock-input" placeholder="Circle name (e.g. Constitutional Law Study Group)" value={newCircleName} onChange={(e) => setNewCircleName(e.target.value)} />
                <input className="mock-input" placeholder="Description (optional)" value={newCircleDesc} onChange={(e) => setNewCircleDesc(e.target.value)} />
                <button className="primary" onClick={createCircle}>＋ Create Circle</button>
              </div>
              <h3>Your circles</h3>
              <div className="feature-strip" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {circles.length === 0 ? (
                  <p style={{ color: "var(--slate)" }}>No study circles yet. Create one above to start collaborating.</p>
                ) : (
                  circles.map((circle: any) => (
                    <div className="panel" key={circle.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <strong style={{ font: "16px Georgia,serif", display: "block" }}>{circle.name}</strong>
                        <span style={{ fontSize: "12px", color: "var(--slate)" }}>{circle.description || "No description"}</span>
                      </div>
                      <span className="tag">{new Date(circle.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {activePage === "updates" && (
            <section className="page active">
              <div className="eyebrow">Pillar 6 · Kenyan legal intelligence monitor</div>
              <h1 className="page-title">Legal Updates</h1>
              <p className="page-desc">Follow new decisions, legislative changes and court practice directions.</p>
              <div className="mock-area"><h3>Your legal watchlist</h3>
                <div className="task"><span>Constitutional &amp; human rights decisions</span><span className="tag">Following</span></div>
                <div className="task"><span>Civil Procedure amendments</span><span className="tag">Following</span></div>
              </div>
            </section>
          )}

          {/* DYNAMIC MY PORTFOLIO */}
          {activePage === "portfolio" && (
            <section className="page active">
              <div className="eyebrow">Supporting module · Academic portfolio</div>
              <h1 className="page-title">My Portfolio</h1>
              <p className="page-desc">Curate research projects, case briefs, writing samples, completed courses, assessment outcomes, advocacy sessions and milestones.</p>
              
              {!portfolioStats ? (
                <p style={{ color: "var(--slate)" }}>Loading your portfolio stats...</p>
              ) : (
                <div className="feature-strip">
                  <div className="feature-mini">
                    <strong>Research projects</strong>
                    <p style={{ fontSize: "24px", color: "var(--accent)", margin: "8px 0" }}>{portfolioStats.projects}</p>
                    <p>Active projects created in your workspace.</p>
                  </div>
                  <div className="feature-mini">
                    <strong>Writing drafts</strong>
                    <p style={{ fontSize: "24px", color: "var(--accent)", margin: "8px 0" }}>{portfolioStats.drafts}</p>
                    <p>Saved legal drafts and case briefs.</p>
                  </div>
                  <div className="feature-mini">
                    <strong>Advocacy sessions</strong>
                    <p style={{ fontSize: "24px", color: "var(--accent)", margin: "8px 0" }}>{portfolioStats.advocacySessions}</p>
                    <p>Completed virtual courtroom exercises.</p>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ================= LECTURER PAGES ================= */}
          {activePage === "lecturer-profile" && (
            <section className="page active">
              <div className="eyebrow">Faculty Workspace</div>
              <h1 className="page-title">Lecturer Profile</h1>
              <p className="page-desc">Manage your teaching schedule, marking queues, and delegated tasks to Teaching Assistants.</p>
              <div className="grid-main" style={{ marginTop: "20px" }}>
                <div className="panel">
                  <div className="panel-head"><h2>Delegated Tasks</h2></div>
                  <div className="task"><span>Evidence CAT · Graded by TA John</span><span className="tag good">Complete</span></div>
                  <div className="task"><span>Constitutional Essays · Graded by TA Mary</span><span className="tag">In progress</span></div>
                </div>
                <div className="panel">
                  <div className="panel-head"><h2>Marking Status</h2></div>
                  <div className="task"><span>Evidence CAT (17 left)</span><button className="primary">Open Rubric</button></div>
                </div>
              </div>
            </section>
          )}

          {activePage === "lecturer" && (
            <section className="page active">
              <div className="eyebrow">Supporting module · Lecturer workspace</div>
              <h1 className="page-title">Lecturer Workspace</h1>
              <p className="page-desc">Course management, reading lists, rubrics, assessment marking, cohort insights — without exposing private student notes.</p>
              <div className="mock-area">
                <h3>Courses &amp; cohorts</h3>
                <div className="task"><span>Constitutional Law · LLB Year 3</span><span className="tag good">Reading list shared</span></div>
                <div className="task"><span>Law of Evidence · LLB Year 2</span><span className="tag urgent">17 submissions to mark</span></div>
                <button className="primary" style={{ marginTop: "10px" }} onClick={() => showToast("Rubric requires backend connection.")}>Open marking queue</button>
              </div>
            </section>
          )}

          {activePage === "researcher" && (
            <section className="page active">
              <div className="eyebrow">Supporting module · Researcher workspace</div>
              <h1 className="page-title">Researcher Workspace</h1>
              <p className="page-desc">Research question development, source comparison, notebooks, citation management, methodology organisation and authority monitoring.</p>
              <div className="mock-area">
                <h3>Methodology &amp; source collections</h3>
                <div className="task"><span>Doctrinal · 41 sources</span><span className="tag">Reviewed</span></div>
                <div className="task"><span>Comparative · Kenya / Uganda / South Africa</span><span className="tag">In progress</span></div>
                <div className="task"><span>Legislative history · 12 amendments</span><span className="tag good">Complete</span></div>
              </div>
            </section>
          )}

          {/* ================= ADMIN PAGES ================= */}
          {activePage === "admin-membership" && (
            <section className="page active">
              <div className="eyebrow">Administration</div>
              <h1 className="page-title">Membership &amp; Permissions</h1>
              <p className="page-desc">Manage institutional access and role-based access control (RBAC).</p>
              <div className="mock-area">
                <h3>Institutional controls</h3>
                <div className="task"><span>LLB Year 1 · Pending approval</span><span className="tag urgent">128</span></div>
                <div className="task"><span>Librarian access requests</span><span className="tag">02</span></div>
                <div className="task"><span>Role updates (RBAC)</span><span className="tag">04</span></div>
              </div>
            </section>
          )}

          {activePage === "admin-compliance" && (
            <section className="page active">
              <div className="eyebrow">Administration</div>
              <h1 className="page-title">Compliance &amp; Audit</h1>
              <p className="page-desc">System health, encryption status, and Kenya Data Protection Act compliance.</p>
              <div className="mock-area">
                <div className="task"><span>Encryption (Transit &amp; Rest)</span><span className="tag good">Active</span></div>
                <div className="task"><span>Voice Recording Consent Logs</span><span className="tag good">Verified</span></div>
                <div className="task"><span>Audit Log Retention (90 days)</span><span className="tag">Healthy</span></div>
              </div>
            </section>
          )}

        </div>
      </main>

      {/* TOAST NOTIFICATION */}
      <div className={`toast ${toastMsg ? "show" : ""}`}>
        {toastMsg}
      </div>
    </div>
  );
}