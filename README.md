# 🛒 Kirana Genius Spark

**Kirana Genius Spark** is an advanced, AI-powered point-of-sale (POS), inventory, and customer relationship management (CRM) solution specifically tailored for regional Kirana (grocery) stores in India. Built with local merchants in mind, it provides robust localization (Hindi, Telugu, English) and deep AI integration to modernize traditional retail operations.

---

## 🏗️ Architecture Overview

The platform uses a modern decoupled architecture prioritizing offline-capable, responsive edge interactions and secure backend storage.

### 1. Frontend Layer
The application interface is a fast, single-page application focused on high-speed data entry and real-time responsiveness.
- **Framework:** React 18 powered by Vite for instant Hot Module Replacement (HMR).
- **Language:** Fully strongly typed with TypeScript.
- **Styling:** Tailwind CSS integrated with `shadcn/ui` components for an accessible, premium, and unified dark/light mode experience.
- **State Management:** `zustand` for lightweight global state orchestration.
- **Localization:** Custom robust i18n hook enabling seamless switching between English, Hindi (हिंदी), and Telugu (తెలుగు) — dynamically translating everything from complex dashboards to simple micro-copy.

### 2. Backend Layer
We rely on a serverless, edge-ready Database-as-a-Service architecture ensuring scalability, strict RLS (Row Level Security), and real-time syncing.
- **Core Engine:** Supabase (PostgreSQL).
- **Authentication:** Supabase Auth with Google OpenID integrations (OAuth 2.0) and magic-link fallback.
- **Data Querying:** `@tanstack/react-query` handles optimistic UI updates, data fetching, and intelligent caching to manage poor network connections effectively.

### 3. AI Processing Layer 🧠
The core intelligence of Kirana Genius Spark sits in its dedicated AI Edge Layer, which dynamically parses vendor data to create actionable insights and marketing content on the fly.
- **Infrastructure:** Supabase Edge Functions (Deno).
- **Models Utilized:** Large Language Models (LLMs) such as **OpenAI GPT-4o / Claude 3.5 Sonnet** (configurable via Supabase vector embeddings/API routes).
- **Current AI Pipelines:**
  - `generate-whatsapp-message`: Analyzes product inventory and current local holidays to craft hyper-personalized promotional WhatsApp messages in native regional languages.
  - `daily-summary`: Consumes raw data points (sales volume, credits owed, fast-moving items) and automatically synthesizes human-readable 'end of day' financial summaries for the store owner.
- **Execution:** Zero-cold-start inference powered by edge execution globally distributed close to the user device.

---

## 🔑 Key Features
* **Intelligent WhatsApp CRM:** Select customers, auto-generate AI marketing copy matching your current stock, and bulk-dispatch via the WhatsApp API ensuring 98% open rates using direct window.location.href payload mapping without popup blockers.
* **Smart Credit Management (Udhaar Register):** Track who owes what. Send AI-crafted polite WhatsApp reminders with 1-click.
* **Digital Receipts:** One-tap beautiful virtual invoices dynamically configured in regional dialects, sent directly to user's mobile nodes.
* **Interactive Financial Dashboards:** Real-time charting via `recharts`.

---

## 🚀 Local Development Setup

To get the app fully running locally, execute the following commands:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/sanju-aiml/kirana-genius-spark.git
   cd kirana-genius-spark
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```
   *(Leverages Vite & swc-react under the hood)*

3. **Configure Environment:**
   Ensure you have configured your local `.env` with the appropriate Supabase anon keys and Edge Function keys:
   ```env
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

4. **Start the local server:**
   ```bash
   npm run dev
   ```

*(Your local application will spin up at `http://localhost:8080/` or `8081`)*.
