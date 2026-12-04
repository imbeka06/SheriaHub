## PRODUCT ENGINEERING SPECIFICATION & ARCHITECTURE BLUEPRINT

## SheriaHub — Functional & Technical Requirements Document

Law School Without the Chaos: Integrated Legal Retrieval, Courtroom Advocacy Simulation, Study Habit Analytics, and Multi-Platform Media Hub for Kenyan LLB & KSL CLE Students

Document ID: SH-FRD-TRD-01

Target Platforms: Web, PWA, Desktop, Mobile

Jurisdiction: Republic of Kenya (LLB & KSL CLE)

Date: November 16, 2026

## 1. Executive Overview & Problem-to-Solution Mapping

SheriaHub is a unified legal study workspace, case retrieval platform, and oral advocacy simulator engineered specifically for Kenyan law students pursuing the Bachelor of Laws (LLB) and the Kenya School of Law Advocates Training Programme (KSL CLE). Rather than forcing students to juggle scattered PDF judgments, unstructured lecture notes, static statutory portals, and isolated timer utilities, SheriaHub consolidates the entire legal study workflow into a single workspace.

## CORE DESIGN PHILOSOPHY — "LAW SCHOOL WITHOUT THE CHAOS"

The interface adopts an editorial legal aesthetic: a deep forest-green command rail paired with a warm parchment workspace and terracotta action accents. Every functional module maps directly to the ten documented friction points experienced by Kenyan law students during coursework, moot preparation, and bar examinations.

| Student Challenge SheriaHub Module Functional Resolution 1. Heavy Reading RAG Case Ingestion & Automatically parses lengthy eKLR judgments, |
| --- |
| Workload NLP Summarizer textbooks, and statutes into structured IRAC briefs, Ratio Decidendi, and Obiter Dicta digests. 2. Academic & Exam IRAC Exam Drafter & Generates model problem-question essays anchored Pressure Flashcard Engine in Kenyan statutes and runs spaced-repetition drills on binding ratios. |
| 3. Time Management Adaptive Study Habit Tracks study sessions, learns peak cognitive hours, Calendar and auto-schedules reading blocks around CATs and KSL bar deadlines. 4. Complex Legal Jurisprudence Concept Translates dense common-law and statutory rules into Doctrines Explainer plain-language analogies paired with Kenyan and Commonwealth precedents. 5. Case Reasoning & Hybrid Semantic & Combines vector retrieval (RAG) with exact statutory Research Keyword Search citation matching across the Constitution of Kenya 2010 and Acts of Parliament. |


| Student Challenge SheriaHub Module |   | Functional Resolution |
| --- | --- | --- |
| 6. Legal Writing & | Pleadings & Skeleton | Provides structured templates for plaints, constitutional |
| Drafting | Argument Studio | petitions, affidavits, and moot skeleton arguments |
|   |   | under Civil Procedure Rules. |
| 7. Oral Presentations | Virtual Kenyan Courtroom | Simulates a live bench with voice/text submissions, |
| & Anxiety | Simulator | judicial interruptions, interlocutory objections, and |
|   |   | courtroom decorum scoring. |
| 8. Focus & Study | Unified Study Audio & | Embeds YouTube study streams/lectures and Spotify |
| Environment | Media Hub | playlists directly inside the workspace alongside offline |
|   |   | courtroom/library soundscapes. |
| 9. Self-Doubt & | Advocacy Progress & Peer | Tracks incremental oral confidence metrics, study |
| Burnout | Mindset Hub | streaks, and peer study groups to counter imposter |
|   |   | syndrome. |
| 10. Financial | Offline-First PWA & Open | Caches downloaded judgments and statutes locally to |
| Constraints | Legal Index | minimize mobile data usage and eliminates paywalls |
|   |   | on core Kenyan legal sources. |

## 2. Functional Requirements Specification (FRD)

## 2.1 Unified Student Dashboard ("Command Center")

Upon authentication, the student lands on a personalized morning workspace displaying active coursework progress, daily reading goals, and single-click entry points into every core module:

- FR-1.1 Personalized Greeting & Active Context: Displays student name, institution/stage (e.g., LLB Year 3 or KSL CLE), and a pinned resume banner for the last opened textbook chapter or judgment.

- FR-1.2 Global Command Search: Persistent top search bar supporting natural-language queries (e.g., "jurisdiction of High Court under Article 165") and direct citations (e.g., "[2017] eKLR").

- FR-1.3 Today's Schedule & Revision Queue: Summarizes scheduled reading blocks, upcoming Continuous Assessment Tests (CATs), moot sessions, and due flashcards.

## 2.2 Virtual Kenyan Courtroom Simulator

Designed to build oral advocacy confidence before physical moot courts and pupillage appearances, this module places the student at the Bar addressing a simulated Kenyan judicial bench:


- FR-2.1 Court Tier & Jurisdiction Selection: Supports the Supreme Court of Kenya (SCOK), Court of Appeal, High Court Divisions (Constitutional & Human Rights, Commercial & Tax, Judicial Review), and Chief Magistrate's Courts.

- FR-2.2 Dual-Mode Oral & Text Advocacy: Students can speak submissions via browser speech-to-text (en-KE locale) or type arguments using quick judicial etiquette starters ("May it please Your Ladyship...").

- FR-2.3 Dynamic Judicial Interrogation: The simulated Presiding Judge evaluates counsel's submissions in real time, tests statutory authority, and challenges counsel with follow-up questions grounded in Kenyan precedent.

- FR-2.4 Interlocutory Objections & Bench Rulings: Students can raise or respond to procedural objections (Relevance, Hearsay, Speculation, Decorum) and receive immediate bench rulings (Sustained or Overruled) accompanied by gavel audio cues.

- FR-2.5 Advocacy & Decorum Scorecard: Evaluates judicial address etiquette, statutory citation accuracy, argument structure, and pacing to produce a post-session confidence report.

## 2.3 Legal RAG & NLP Retrieval Engine

Provides comprehensive access to Kenyan primary and secondary legal materials with automated natural-language synthesis:

- FR-3.1 Pre-Indexed Kenyan Legal Corpus: Houses the Constitution of Kenya 2010, Revised Laws of Kenya (Cap 21 Civil Procedure, Cap 23 Law of Contract, Cap 63 Penal Code, Cap 80 Evidence Act), and landmark eKLR rulings.

- FR-3.2 Custom Document Ingestion (PDF/DOCX/Text): Allows students to upload lecture handouts, textbooks, or full judgments. The NLP pipeline chunks, indexes, and auto-extracts Facts, Legal Issues, Rules, Application, Ratio Decidendi, and Obiter Dicta.

- FR-3.3 Hybrid Retrieval Modes: Toggles seamlessly between Semantic Vector Search (concept matching) and Exact Citation/Statutory Section Lookup.

- FR-3.4 Grounded Citation Verification: Every generated summary or answer links directly to exact paragraph numbers in the source judgment or specific Articles/Sections of the cited statute.

## 2.4 Integrated Study Audio & Media Hub (YouTube, Spotify & Soundscapes)

Recognizes that students rely on background music, recorded lectures, and ambient audio to sustain deep reading sessions without leaving the study environment:

- FR-4.1 Dual-Platform Media Connector: Provides a docked mini-player and expandable Study Media Hub supporting both YouTube and Spotify streams inside the workspace.

- FR-4.2 YouTube Lecture & Playlist Player: Students can paste any YouTube video or playlist URL (recorded constitutional law lectures, lo-fi focus streams, or KSL revision tutorials) or connect their YouTube account via OAuth 2.0 to browse saved study playlists.


- FR-4.3 Spotify Study Integration: Supports embedded curated focus playlists out of the box and optional Spotify Web Playback SDK connection for students with Spotify accounts to control playback directly within SheriaHub.

- FR-4.4 Offline Ambient Courtroom & Library Soundscapes: Built-in synthesized/cached audio loops (Nairobi Law Library quiet hum, gentle rain, and courtroom ambiance) that function completely offline.

## 2.5 Adaptive Study Habit Tracker & Smart Calendar

- FR-5.1 Behavioral Habit Profiling: Logs session start/end times, subject focus duration, and completion velocity to identify each student's peak cognitive window (e.g., Early Morning vs. Night Owl) and optimal Pomodoro interval.

- FR-5.2 Exam & Moot Countdown Scheduler: Tracks university semester dates, CATs, moot submission deadlines, and KSL bar examination dates, dynamically redistributing unread cases when a student falls behind.

- FR-5.3 Cross-Device Smart Reminders: Dispatches browser push notifications, PWA alerts, and optional calendar sync (.ics / Google Calendar) ahead of scheduled study blocks.

## 2.6 Textbook Hub, Legal Writing Studio & Peer Study Rooms

- FR-6.1 Structured LLB & KSL Unit Digests: Organizes core units (Law of Torts, Constitutional Law, Criminal Law, Evidence, Civil Procedure, Commercial Law, Conveyancing) into digestible chapter outlines and flashcards.

- FR-6.2 IRAC & Pleadings Drafter: Guides students through drafting exam problem answers and formal Kenyan court pleadings with statutory verification checklists.

- FR-6.3 Peer Study Circles & Wellness Check-Ins: Enables small student study groups to share annotated case briefs, conduct peer moot cross-examinations, and track mental wellness/burnout recovery streaks.

## 3. Technical Requirements Document (TRD)

## 3.1 Multi-Platform Application Architecture

To support seamless progression from Web to Progressive Web App (PWA), Desktop, and native Mobile applications without duplicating business logic, SheriaHub adopts a shared TypeScript monorepo architecture:

| Architecture Layer Selected Stack | Technical Rationale |
| --- | --- |
| Web & PWA Client React / Next.js + TypeScript + | Delivers responsive desktop/mobile web access |
| Tailwind CSS + Workbox Service | with offline caching, background sync, and |
| Workers | installable home-screen PWA support. |
| Desktop Wrapper Tauri (Rust core) or Electron | Packages the web client into lightweight |
|   | Windows, macOS, and Linux desktop installers |
|   | with native local file system access for PDF |
|   | libraries. |


| Architecture Layer Selected Stack | Technical Rationale |
| --- | --- |
| Mobile Application React Native / Expo (Shared Core | Reuses API clients, state stores, and study logic |
| Hooks) | for native iOS and Android apps with native |
|   | push notifications and background audio. |
| Node.js (Fastify/NestJS) + Python Backend & API | Separates real-time user/session APIs from |
| (FastAPI for NLP/RAG workers) Gateway | compute-intensive PDF parsing, OCR, and |
|   | vector embedding pipelines. |
| Primary Database PostgreSQL + pgvector | Stores relational user profiles, calendars, study |
| extension | logs, and high-dimensional legal text |
|   | embeddings in a single transactional engine. |
| Offline Local Store IndexedDB (Dexie.js) / SQLite | Ensures full offline access to downloaded |
| (Desktop & Mobile) | statutes, case summaries, flashcards, and |
|   | study schedules during low-connectivity |
|   | periods. |

## 3.2 RAG & Legal NLP Pipeline Specification

- Document Ingestion & Cleaning: Uploaded PDFs and eKLR HTML/text files pass through an extraction pipeline (PyMuPDF + Tesseract OCR fallback for scanned judgments) that strips headers/footers and preserves paragraph numbering ([1], [2]).

- Legal-Aware Semantic Chunking: Splits judgments along structural legal boundaries (Background, Issues for Determination, Submissions, Analysis, Disposition) into 512–800 token chunks with 15% overlap and metadata tags (Court, Year, Judges, Cited Statutes).

- Hybrid Retrieval & Re-Ranking: Queries execute parallel dense vector similarity search (pgvector HNSW index) and sparse BM25 keyword search (to capture exact statutory sections like Section 106B), merged via Reciprocal Rank Fusion (RRF).

- Speech & Audio Pipeline: Courtroom Simulator utilizes Web Speech API (SpeechRecognition) with cloud Whisper fallback for Kenyan English legal terminology, paired with Web Audio API synthesis for courtroom sound effects.

## 3.3 Media Integration & Third-Party APIs

- YouTube IFrame Player & Data API v3: Embeds privacy-enhanced YouTube players (youtube-nocookie.com) for instant URL playback and optional OAuth 2.0 read-only scope (youtube.readonly) to import student study playlists.

- Spotify Embed & Web Playback SDK: Uses Spotify oEmbed/IFrame widgets for zero-auth playlist streaming plus optional OAuth 2.0 PKCE authentication for full track controls.

- Data Privacy & Compliance: Fully compliant with the Kenya Data Protection Act, 2019. User-uploaded notes and study habit telemetry are encrypted at rest (AES-256) and in transit (TLS 1.3), with user-controlled data export and deletion.


## 4. Phased Implementation Roadmap

Development is structured into five incremental phases so students receive a working, high-value study companion early while progressively expanding media, offline, and cross-platform capabilities:

| Phase Milestone Name Key Deliverables & Features |   |   | Exit Criteria |
| --- | --- | --- | --- |
| Phase 1 | Core Web Foundation & | Editorial dashboard UI, Kenyan Statutes | Responsive web |
| (Weeks 1–3) | Study Audio Hub | Navigator, pre-loaded landmark eKLR case | app deployed; |
|   |   | bank, YouTube & Spotify dual study player, and | media hub plays |
|   |   | offline ambient soundscapes. | YouTube & |
|   |   |   | Spotify streams |
|   |   |   | smoothly. |
| Phase 2 | RAG Legal Search & | PostgreSQL + pgvector backend, PDF/text | Students upload |
| (Weeks 4–7) | Document Upload | uploader with OCR, automated IRAC & Ratio | any |
|   |   | Decidendi extractor, and hybrid citation search. | judgment/textbook |
|   |   |   | PDF and receive |
|   |   |   | cited IRAC |
|   |   |   | summaries in |
|   |   |   | <10s. |
| Phase 3 | Virtual Kenyan | Multi-tier Kenyan bench personas, speech-to- | End-to-end |
| (Weeks 8– | Courtroom Simulator | text advocacy input, interlocutory objection | voice/text moot |
| 11) |   | engine, gavel/room audio, and decorum | session functional |
|   |   | feedback scorecard. | across all 5 |
|   |   |   | Kenyan court |
|   |   |   | scenarios. |
| Phase 4 | Adaptive Habit Calendar | Study habit analyzer, CAT/KSL exam | Installable PWA |
| (Weeks 12– | & PWA Offline Sync | countdown scheduler, spaced-repetition | achieves 100% |
| 15) |   | flashcards, Service Worker offline caching, and | offline access to |
|   |   | IndexedDB sync. | saved cases, |
|   |   |   | notes, and |
|   |   |   | calendar. |
| Phase 5 | Desktop & Mobile App | Tauri desktop builds (Windows/macOS/Linux), | Production |
| (Weeks 16– | Releases + Peer Circles | React Native mobile apps (Android/iOS), peer | releases |
| 20) |   | study rooms, and shared case-brief | published across |
|   |   | repositories. | Web, Desktop, |
|   |   |   | and Mobile stores. |
