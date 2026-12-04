"use client";

import { useState, useEffect, useRef } from "react";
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

export default function StudentWorkspace() {
  const { user, loading, logout, updateProfile } = useAuth();
  
  // 1. ALL HOOKS MUST BE AT THE VERY TOP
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

  // Friendship State
  const [friends, setFriends] = useState<any[]>([]);
  const [incoming, setIncoming] = useState<any[]>([]);
  const [outgoing, setOutgoing] = useState<any[]>([]);
  const [friendEmail, setFriendEmail] = useState("");

  // Circle detail state
  const [selectedCircle, setSelectedCircle] = useState<any>(null);
  const [circleMembers, setCircleMembers] = useState<any[]>([]);
  const [sharedNotes, setSharedNotes] = useState<any[]>([]);
  const [shareNoteId, setShareNoteId] = useState<string>("");
  const [shareNoteOptions, setShareNoteOptions] = useState<any[]>([]);

  // Legal Updates State
  const [legalUpdates, setLegalUpdates] = useState<any[]>([]);

  // Planner (tasks) State
  const [tasks, setTasks] = useState<any[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDue, setNewTaskDue] = useState("");

  // Study Notes State
  const [years, setYears] = useState<any[]>([]);
  const [selectedYearId, setSelectedYearId] = useState<string | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [unitNotes, setUnitNotes] = useState<any[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [noteDetail, setNoteDetail] = useState<any>(null);

  // Advocacy Lab State
  const [advocacyChat, setAdvocacyChat] = useState<{role: string, content: string}[]>([
    { role: "assistant", content: "The High Court is now in session. Counsel, present your oral submission — I will put to you a question of procedure." }
  ]);
  const [advocacyInput, setAdvocacyInput] = useState("");
  const [advocacyTyping, setAdvocacyTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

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
  const [portfolioProjects, setPortfolioProjects] = useState<any[]>([]);
  const [portfolioDrafts, setPortfolioDrafts] = useState<any[]>([]);

  // Project/Draft editing state
  const [editingProject, setEditingProject] = useState<any>(null);
  const [editProjTitle, setEditProjTitle] = useState("");
  const [editProjDesc, setEditProjDesc] = useState("");
  const [editingDraft, setEditingDraft] = useState<any>(null);
  const [editDraftTitle, setEditDraftTitle] = useState("");
  const [editDraftContent, setEditDraftContent] = useState("");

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

  // Fetch Portfolio Stats + items Effect
  useEffect(() => {
    if (activePage === "portfolio") {
      const token = localStorage.getItem("sheriahub_token");
      fetch("http://localhost:3001/api/v1/portfolio/stats", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setPortfolioStats(data.stats))
        .catch(err => console.error(err));
      fetch("http://localhost:3001/api/v1/projects", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setPortfolioProjects(data.projects || []))
        .catch(err => console.error(err));
      fetch("http://localhost:3001/api/v1/drafts", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setPortfolioDrafts(data.drafts || []))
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

  // Fetch Study Circles, Friends + shareable notes Effect
  useEffect(() => {
    if (activePage === "circles") {
      const token = localStorage.getItem("sheriahub_token");
      fetch("http://localhost:3001/api/v1/circles", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setCircles(data.circles || []))
        .catch(err => console.error(err));
      fetch("http://localhost:3001/api/v1/friends", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => { setFriends(data.friends || []); setIncoming(data.incoming || []); setOutgoing(data.outgoing || []); })
        .catch(err => console.error(err));
      fetch("http://localhost:3001/api/v1/curriculum/notes", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setShareNoteOptions(data.notes || []))
        .catch(err => console.error(err));
    }
  }, [activePage]);

  const refreshFriends = async () => {
    const token = localStorage.getItem("sheriahub_token");
    const res = await fetch("http://localhost:3001/api/v1/friends", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setFriends(data.friends || []);
    setIncoming(data.incoming || []);
    setOutgoing(data.outgoing || []);
  };

  const refreshCircleDetail = async (circleId: string) => {
    const token = localStorage.getItem("sheriahub_token");
    const [m, n] = await Promise.all([
      fetch(`http://localhost:3001/api/v1/circles/${circleId}/members`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      fetch(`http://localhost:3001/api/v1/circles/${circleId}/notes`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
    ]);
    setCircleMembers(m.members || []);
    setSharedNotes(n.sharedNotes || []);
  };

  const openCircle = (circle: any) => {
    setSelectedCircle(circle);
    setShareNoteId("");
    refreshCircleDetail(circle.id);
  };

  const sendFriendRequest = async () => {
    if (!friendEmail.trim()) return;
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch("http://localhost:3001/api/v1/friends/request", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email: friendEmail.trim() })
      });
      const data = await res.json();
      if (res.ok) { setFriendEmail(""); showToast("Friend request sent."); refreshFriends(); }
      else showToast(data.error || "Could not send request.");
    } catch (err) { console.error(err); showToast("Error sending request."); }
  };

  const acceptFriend = async (id: string) => {
    try {
      const token = localStorage.getItem("sheriahub_token");
      await fetch(`http://localhost:3001/api/v1/friends/${id}/accept`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast("Friend request accepted.");
      refreshFriends();
    } catch (err) { console.error(err); }
  };

  const rejectFriend = async (id: string) => {
    try {
      const token = localStorage.getItem("sheriahub_token");
      await fetch(`http://localhost:3001/api/v1/friends/${id}/reject`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast("Removed.");
      refreshFriends();
    } catch (err) { console.error(err); }
  };

  const addMemberToCircle = async (userId: string) => {
    if (!selectedCircle) return;
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch(`http://localhost:3001/api/v1/circles/${selectedCircle.id}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ userId })
      });
      if (res.ok) { showToast("Member added."); refreshCircleDetail(selectedCircle.id); }
    } catch (err) { console.error(err); }
  };

  const shareNoteToCircle = async () => {
    if (!selectedCircle || !shareNoteId) return;
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch(`http://localhost:3001/api/v1/circles/${selectedCircle.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ noteId: shareNoteId })
      });
      if (res.ok) { setShareNoteId(""); showToast("Note shared to circle."); refreshCircleDetail(selectedCircle.id); }
    } catch (err) { console.error(err); showToast("Error sharing note."); }
  };

  // Fetch Curriculum Years Effect
  useEffect(() => {
    if (activePage === "notes") {
      const token = localStorage.getItem("sheriahub_token");
      fetch("http://localhost:3001/api/v1/curriculum/years", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setYears(data.years || []))
        .catch(err => console.error(err));
    }
  }, [activePage]);

  // Fetch Notes for selected unit
  useEffect(() => {
    if (selectedUnitId) {
      const token = localStorage.getItem("sheriahub_token");
      fetch(`http://localhost:3001/api/v1/curriculum/units/${selectedUnitId}/notes`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setUnitNotes(data.notes || []))
        .catch(err => console.error(err));
    } else {
      setUnitNotes([]);
    }
  }, [selectedUnitId]);

  // Fetch full note content
  useEffect(() => {
    if (selectedNoteId) {
      const token = localStorage.getItem("sheriahub_token");
      fetch(`http://localhost:3001/api/v1/curriculum/notes/${selectedNoteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setNoteDetail(data.note))
        .catch(err => console.error(err));
    } else {
      setNoteDetail(null);
    }
  }, [selectedNoteId]);

  // Fetch Legal Updates Effect
  useEffect(() => {
    if (activePage === "updates") {
      const token = localStorage.getItem("sheriahub_token");
      fetch("http://localhost:3001/api/v1/library/documents/recent", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setLegalUpdates(data.documents || []))
        .catch(err => console.error(err));
    }
  }, [activePage]);

  // Fetch Planner Tasks Effect
  useEffect(() => {
    if (activePage === "learning-studio") {
      const token = localStorage.getItem("sheriahub_token");
      fetch("http://localhost:3001/api/v1/tasks", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setTasks(data.tasks || []))
        .catch(err => console.error(err));
    }
  }, [activePage]);

  const createTask = async () => {
    if (!newTaskTitle.trim()) return;
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch("http://localhost:3001/api/v1/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: newTaskTitle, dueDate: newTaskDue || undefined })
      });
      const data = await res.json();
      if (res.ok) { setTasks([data.task, ...tasks]); setNewTaskTitle(""); setNewTaskDue(""); showToast("Task added."); }
    } catch (err) { console.error(err); }
  };

  const toggleTask = async (id: string, done: boolean) => {
    const token = localStorage.getItem("sheriahub_token");
    const res = await fetch(`http://localhost:3001/api/v1/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ done })
    });
    const data = await res.json();
    if (res.ok) setTasks(tasks.map(t => t.id === id ? data.task : t));
  };

  const deleteTask = async (id: string) => {
    const token = localStorage.getItem("sheriahub_token");
    const res = await fetch(`http://localhost:3001/api/v1/tasks/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setTasks(tasks.filter(t => t.id !== id));
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2600);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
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

  const downloadNotePdf = async (noteId: string, title: string) => {
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch(`http://localhost:3001/api/v1/curriculum/notes/${noteId}/pdf`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      showToast("Error downloading PDF.");
    }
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

  const startEditProject = (proj: any) => {
    setEditingProject(proj);
    setEditProjTitle(proj.title);
    setEditProjDesc(proj.description || "");
  };

  const cancelEditProject = () => setEditingProject(null);

  const updateProject = async () => {
    if (!editingProject || !editProjTitle.trim()) return;
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch(`http://localhost:3001/api/v1/projects/${editingProject.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: editProjTitle, description: editProjDesc })
      });
      const data = await res.json();
      if (res.ok) {
        setProjects(projects.map(p => p.id === editingProject.id ? data.project : p));
        setEditingProject(null);
        showToast("Project updated.");
      }
    } catch (err) { console.error(err); showToast("Error updating project."); }
  };

  const deleteProject = async (id: string) => {
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch(`http://localhost:3001/api/v1/projects/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) { setProjects(projects.filter(p => p.id !== id)); showToast("Project deleted."); }
    } catch (err) { console.error(err); showToast("Error deleting project."); }
  };

  const startEditDraft = (draft: any) => {
    setEditingDraft(draft);
    setEditDraftTitle(draft.title);
    setEditDraftContent(draft.content);
  };

  const cancelEditDraft = () => setEditingDraft(null);

  const updateDraft = async () => {
    if (!editingDraft || !editDraftTitle.trim()) return;
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch(`http://localhost:3001/api/v1/drafts/${editingDraft.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: editDraftTitle, content: editDraftContent })
      });
      const data = await res.json();
      if (res.ok) {
        setDrafts(drafts.map(d => d.id === editingDraft.id ? data.draft : d));
        setEditingDraft(null);
        showToast("Draft updated.");
      }
    } catch (err) { console.error(err); showToast("Error updating draft."); }
  };

  const deleteDraft = async (id: string) => {
    try {
      const token = localStorage.getItem("sheriahub_token");
      const res = await fetch(`http://localhost:3001/api/v1/drafts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) { setDrafts(drafts.filter(d => d.id !== id)); showToast("Draft deleted."); }
    } catch (err) { console.error(err); showToast("Error deleting draft."); }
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

  const toggleListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast("Voice input is not supported in this browser. Use Chrome or Edge.");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-KE";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setAdvocacyInput(transcript);
    };
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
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
    ...defaultRoleData.student,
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
          <div className="nav-group">
            <p className="nav-label">Workspace</p>
            <nav className="nav">
              <button className={activePage === "overview" ? "active" : ""} onClick={() => setActivePage("overview")}><span className="ico">⌂</span>Overview</button>
              <button className={activePage === "student-profile" ? "active" : ""} onClick={() => setActivePage("student-profile")}><span className="ico">◔</span>Student Profile</button>
              <button className={activePage === "learning-studio" ? "active" : ""} onClick={() => setActivePage("learning-studio")}><span className="ico">▦</span>Learning Studio</button>
              <button className={activePage === "workspace" ? "active" : ""} onClick={() => setActivePage("workspace")}><span className="ico">▣</span>Research Desk</button>
              <button className={activePage === "library" ? "active" : ""} onClick={() => setActivePage("library")}><span className="ico">▤</span>Legal Library</button>
              <button className={activePage === "notes" ? "active" : ""} onClick={() => setActivePage("notes")}><span className="ico">📚</span>Study Notes</button>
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
                  <h3>Add a study task</h3>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input className="mock-input" style={{ flex: 1 }} placeholder="Task (e.g. Evidence Law · CAT revision)" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} />
                    <input className="mock-input" style={{ width: "140px" }} placeholder="Due (optional)" value={newTaskDue} onChange={(e) => setNewTaskDue(e.target.value)} />
                    <button className="primary" onClick={createTask}>Add</button>
                  </div>
                </div>

                {tasks.length === 0 ? (
                  <div className="mock-area"><p style={{ color: "var(--slate)" }}>No tasks yet. Add your first study task above.</p></div>
                ) : (
                  tasks.map((task: any) => (
                    <div className="mock-area" key={task.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id, !task.done)} />
                        <div>
                          <span style={{ textDecoration: task.done ? "line-through" : "none", color: task.done ? "var(--slate)" : "inherit" }}>{task.title}</span>
                          {task.dueDate ? <span style={{ fontSize: "11px", color: "var(--slate)", marginLeft: "8px" }}>· {task.dueDate}</span> : null}
                        </div>
                      </div>
                      <button className="pill-btn" onClick={() => deleteTask(task.id)}>Delete</button>
                    </div>
                  ))
                )}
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

          {/* ================= STUDY NOTES ================= */}
          {activePage === "notes" && (
            <section className="page active">
              <div className="eyebrow">Curriculum · Study Notes</div>
              <h1 className="page-title">Study Notes</h1>
              <p className="page-desc">Browse notes organised by academic year and unit. Study inline or download as PDF.</p>

              <div className="tab-row" style={{ marginTop: "18px" }}>
                {years.map((y: any) => (
                  <button
                    key={y.id}
                    className={selectedYearId === y.id ? "active" : ""}
                    onClick={() => { setSelectedYearId(y.id); setSelectedUnitId(null); setSelectedNoteId(null); }}
                  >
                    {y.name}
                  </button>
                ))}
              </div>

              <div className="grid-main" style={{ gridTemplateColumns: "300px 1fr", marginTop: "18px", alignItems: "start" }}>
                <div className="panel">
                  <div className="panel-head"><h2>Units</h2></div>
                  {selectedYearId ? (
                    (years.find((y: any) => y.id === selectedYearId)?.units || []).map((u: any) => (
                      <button
                        key={u.id}
                        className="task"
                        style={{ width: "100%", textAlign: "left", border: "none", cursor: "pointer", background: selectedUnitId === u.id ? "var(--ink)" : "transparent", color: selectedUnitId === u.id ? "#fff" : "inherit" }}
                        onClick={() => { setSelectedUnitId(u.id); setSelectedNoteId(null); }}
                      >
                        <span>{u.name}</span>
                        <span className="tag">{u._count?.notes ?? 0}</span>
                      </button>
                    ))
                  ) : (
                    <p style={{ color: "var(--slate)" }}>Select a year to view its units.</p>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  {selectedUnitId && (
                    <div className="panel">
                      <div className="panel-head"><h2>Notes</h2></div>
                      {unitNotes.length === 0 ? (
                        <p style={{ color: "var(--slate)" }}>No notes yet for this unit.</p>
                      ) : (
                        unitNotes.map((n: any) => (
                          <button
                            key={n.id}
                            className="task"
                            style={{ width: "100%", textAlign: "left", border: "none", cursor: "pointer", background: selectedNoteId === n.id ? "var(--ink)" : "transparent", color: selectedNoteId === n.id ? "#fff" : "inherit" }}
                            onClick={() => setSelectedNoteId(n.id)}
                          >
                            <span>{n.title}</span>
                            <span className="tag">{new Date(n.createdAt).toLocaleDateString()}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}

                  {noteDetail && (
                    <div className="panel">
                      <div className="panel-head" style={{ justifyContent: "space-between" }}>
                        <h2>{noteDetail.title}</h2>
                        <button className="primary" onClick={() => downloadNotePdf(noteDetail.id, noteDetail.title)}>Download PDF</button>
                      </div>
                      <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.7", maxHeight: "480px", overflowY: "auto", padding: "4px 2px" }}>
                        {noteDetail.content}
                      </div>
                    </div>
                  )}
                </div>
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
                    editingProject?.id === proj.id ? (
                      <div className="panel" key={proj.id}>
                        <input className="mock-input" placeholder="Project title" value={editProjTitle} onChange={e => setEditProjTitle(e.target.value)} />
                        <input className="mock-input" placeholder="Short description" value={editProjDesc} onChange={e => setEditProjDesc(e.target.value)} />
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button className="primary" onClick={updateProject}>Save</button>
                          <button className="pill-btn" onClick={cancelEditProject}>Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <div className="panel" key={proj.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => startEditProject(proj)}>
                        <div>
                          <strong style={{ font: "16px Georgia,serif", display: "block" }}>{proj.title}</strong>
                          <span style={{ fontSize: "12px", color: "var(--slate)" }}>{proj.description || "No description"}</span>
                        </div>
                        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          <span className="tag good">{proj.status}</span>
                          <button className="pill-btn" onClick={(e) => { e.stopPropagation(); startEditProject(proj); }}>Edit</button>
                          <button className="pill-btn" onClick={(e) => { e.stopPropagation(); deleteProject(proj.id); }}>Delete</button>
                        </div>
                      </div>
                    )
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
                    editingDraft?.id === draft.id ? (
                      <div className="panel" key={draft.id}>
                        <input className="mock-input" placeholder="Draft title" value={editDraftTitle} onChange={e => setEditDraftTitle(e.target.value)} />
                        <textarea className="mock-input" rows={5} value={editDraftContent} onChange={e => setEditDraftContent(e.target.value)}></textarea>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button className="primary" onClick={updateDraft}>Save</button>
                          <button className="pill-btn" onClick={cancelEditDraft}>Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <div className="panel" key={draft.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => startEditDraft(draft)}>
                        <div>
                          <strong style={{ font: "16px Georgia,serif", display: "block" }}>{draft.title}</strong>
                          <span style={{ fontSize: "12px", color: "var(--slate)" }}>{draft.draftType}</span>
                        </div>
                        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          <span className="tag">{new Date(draft.updatedAt).toLocaleDateString()}</span>
                          <button className="pill-btn" onClick={(e) => { e.stopPropagation(); startEditDraft(draft); }}>Edit</button>
                          <button className="pill-btn" onClick={(e) => { e.stopPropagation(); deleteDraft(draft.id); }}>Delete</button>
                        </div>
                      </div>
                    )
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
                    <button
                      className={isListening ? "primary" : "pill-btn"}
                      style={isListening ? { background: "var(--accent)", color: "#fff" } : {}}
                      onClick={toggleListening}
                      title="Speak your submission"
                    >
                      {isListening ? "● Listening…" : "🎤 Speak"}
                    </button>
                    <input
                      className="mock-input"
                      style={{ margin: 0, flex: 1 }}
                      placeholder={isListening ? "Listening — speak your submission…" : "Present your oral submission…"}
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
              <p className="page-desc">Add friends, form study circles, and share notes with your study group.</p>

              <div className="grid-main" style={{ gridTemplateColumns: "340px 1fr", marginTop: "20px", alignItems: "start" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div className="panel">
                    <div className="panel-head"><h2>Friends</h2></div>
                    <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                      <input className="mock-input" style={{ flex: 1 }} placeholder="Friend's email" value={friendEmail} onChange={(e) => setFriendEmail(e.target.value)} />
                      <button className="primary" onClick={sendFriendRequest}>Add</button>
                    </div>

                    {incoming.length > 0 && (
                      <>
                        <p className="nav-label" style={{ margin: "8px 0 4px" }}>Incoming requests</p>
                        {incoming.map((r: any) => (
                          <div key={r.id} className="task">
                            <span>{r.friend?.name || "Unknown"}</span>
                            <div style={{ display: "flex", gap: "6px" }}>
                              <button className="primary" onClick={() => acceptFriend(r.id)}>Accept</button>
                              <button className="pill-btn" onClick={() => rejectFriend(r.id)}>Reject</button>
                            </div>
                          </div>
                        ))}
                      </>
                    )}

                    {outgoing.length > 0 && (
                      <>
                        <p className="nav-label" style={{ margin: "8px 0 4px" }}>Pending (sent)</p>
                        {outgoing.map((r: any) => (
                          <div key={r.id} className="task"><span>{r.friend?.name || "Unknown"}</span><span className="tag">Pending</span></div>
                        ))}
                      </>
                    )}

                    <p className="nav-label" style={{ margin: "8px 0 4px" }}>Your friends</p>
                    {friends.length === 0 ? (
                      <p style={{ color: "var(--slate)" }}>No friends yet. Add a friend by email to start collaborating.</p>
                    ) : (
                      friends.map((f: any) => (
                        <div key={f.id} className="task">
                          <span>{f.friend?.name || "Unknown"}</span>
                          <span style={{ fontSize: "10px", color: "var(--slate)" }}>{f.friend?.email}</span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h2>Create a circle</h2></div>
                    <input className="mock-input" placeholder="Circle name" value={newCircleName} onChange={(e) => setNewCircleName(e.target.value)} />
                    <input className="mock-input" placeholder="Description (optional)" value={newCircleDesc} onChange={(e) => setNewCircleDesc(e.target.value)} />
                    <button className="primary" style={{ width: "100%" }} onClick={createCircle}>＋ Create Circle</button>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div className="panel">
                    <div className="panel-head"><h2>Your circles</h2></div>
                    {circles.length === 0 ? (
                      <p style={{ color: "var(--slate)" }}>No study circles yet. Create one to start collaborating.</p>
                    ) : (
                      circles.map((circle: any) => (
                        <button
                          key={circle.id}
                          className="task"
                          style={{ width: "100%", textAlign: "left", border: "none", cursor: "pointer", background: selectedCircle?.id === circle.id ? "var(--ink)" : "transparent", color: selectedCircle?.id === circle.id ? "#fff" : "inherit" }}
                          onClick={() => openCircle(circle)}
                        >
                          <span>{circle.name}</span>
                          <span className="tag">{circle._count?.sharedNotes ?? 0} notes · {circle.members?.length ?? 0} members</span>
                        </button>
                      ))
                    )}
                  </div>

                  {selectedCircle && (
                    <div className="panel">
                      <div className="panel-head"><h2>{selectedCircle.name}</h2></div>
                      <p style={{ fontSize: "12px", color: "var(--slate)" }}>{selectedCircle.description || "No description"}</p>

                      <p className="nav-label" style={{ margin: "12px 0 6px" }}>Members ({circleMembers.length})</p>
                      {circleMembers.length === 0 ? (
                        <p style={{ color: "var(--slate)" }}>No members yet.</p>
                      ) : (
                        circleMembers.map((m: any) => (
                          <div key={m.id} className="task"><span>{m.user?.name || "Unknown"}</span><span className="tag">{m.role}</span></div>
                        ))
                      )}

                      <p className="nav-label" style={{ margin: "12px 0 6px" }}>Invite a friend</p>
                      {friends.length === 0 ? (
                        <p style={{ color: "var(--slate)" }}>Add friends first, then invite them here.</p>
                      ) : (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                          {friends.map((f: any) => (
                            <button key={f.id} className="pill-btn" onClick={() => addMemberToCircle(f.friend?.id)}>＋ {f.friend?.name || "Friend"}</button>
                          ))}
                        </div>
                      )}

                      <p className="nav-label" style={{ margin: "12px 0 6px" }}>Shared notes ({sharedNotes.length})</p>
                      <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                        <select className="mock-input" style={{ flex: 1 }} value={shareNoteId} onChange={(e) => setShareNoteId(e.target.value)}>
                          <option value="">Select a note to share…</option>
                          {shareNoteOptions.map((n: any) => (
                            <option key={n.id} value={n.id}>{n.title} ({n.unit?.name})</option>
                          ))}
                        </select>
                        <button className="primary" onClick={shareNoteToCircle} disabled={!shareNoteId}>Share</button>
                      </div>
                      {sharedNotes.length === 0 ? (
                        <p style={{ color: "var(--slate)" }}>No notes shared yet.</p>
                      ) : (
                        sharedNotes.map((s: any) => (
                          <div key={s.id} className="task">
                            <span>{s.note?.title || "Untitled note"}</span>
                            <span style={{ fontSize: "10px", color: "var(--slate)" }}>shared by {s.author?.name || "a member"} · {new Date(s.createdAt).toLocaleDateString()}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {activePage === "updates" && (
            <section className="page active">
              <div className="eyebrow">Pillar 6 · Kenyan legal intelligence monitor</div>
              <h1 className="page-title">Legal Updates</h1>
              <p className="page-desc">Recent judgments indexed from Kenya Law. Click a case to open it in the Research Desk.</p>

              <div className="panel">
                <div className="panel-head"><h2>Recent Judgments</h2><span className="tag">{legalUpdates.length} recent</span></div>
                <div style={{ maxHeight: "560px", overflowY: "auto" }}>
                  {legalUpdates.length === 0 ? (
                    <p style={{ color: "var(--slate)" }}>Loading recent judgments…</p>
                  ) : (
                    legalUpdates.map((doc: any) => (
                      <button
                        key={doc.id}
                        className="task"
                        style={{ width: "100%", textAlign: "left", border: "none", cursor: "pointer", background: "transparent" }}
                        onClick={() => openDocument(doc)}
                      >
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ display: "block" }}>{doc.title}</strong>
                          <span style={{ fontSize: "11px", color: "var(--slate)" }}>{doc.court}{doc.year ? ` · ${doc.year}` : ""}{doc.citation ? ` · ${doc.citation}` : ""}</span>
                        </div>
                        <span className="tag">{doc.year}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </section>
          )}

          {/* DYNAMIC MY PORTFOLIO */}
          {activePage === "portfolio" && (
            <section className="page active">
              <div className="eyebrow">Supporting module · Academic portfolio</div>
              <h1 className="page-title">My Portfolio</h1>
              <p className="page-desc">Your research projects and writing drafts — click any item to open and edit it.</p>

              {!portfolioStats ? (
                <p style={{ color: "var(--slate)" }}>Loading your portfolio...</p>
              ) : (
                <>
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
                  </div>

                  <div className="grid-main" style={{ gridTemplateColumns: "1fr 1fr", marginTop: "20px", alignItems: "start" }}>
                    <div className="panel">
                      <div className="panel-head"><h2>Research Projects</h2><button className="pill-btn" onClick={() => setActivePage("projects")}>Open →</button></div>
                      {portfolioProjects.length === 0 ? (
                        <p style={{ color: "var(--slate)" }}>No projects yet.</p>
                      ) : (
                        portfolioProjects.map((proj: any) => (
                          <button key={proj.id} className="task" style={{ width: "100%", textAlign: "left", border: "none", cursor: "pointer", background: "transparent" }} onClick={() => setActivePage("projects")}>
                            <span>{proj.title}</span>
                            <span className="tag good">{proj.status}</span>
                          </button>
                        ))
                      )}
                    </div>

                    <div className="panel">
                      <div className="panel-head"><h2>Writing Drafts</h2><button className="pill-btn" onClick={() => setActivePage("writing")}>Open →</button></div>
                      {portfolioDrafts.length === 0 ? (
                        <p style={{ color: "var(--slate)" }}>No drafts yet.</p>
                      ) : (
                        portfolioDrafts.map((draft: any) => (
                          <button key={draft.id} className="task" style={{ width: "100%", textAlign: "left", border: "none", cursor: "pointer", background: "transparent" }} onClick={() => setActivePage("writing")}>
                            <span>{draft.title}</span>
                            <span className="tag">{new Date(draft.updatedAt).toLocaleDateString()}</span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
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