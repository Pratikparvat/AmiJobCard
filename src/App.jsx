import React, { useState, useEffect } from "react";
import { 
  getJobCards, 
  saveJobCard, 
  deleteJobCard, 
  isFirebaseActive 
} from "./services/db";
import Dashboard from "./components/Dashboard";
import JobCardForm from "./components/JobCardForm";
import SettingsModal from "./components/SettingsModal";
import { Sun, Moon, Database } from "lucide-react";

const VIEWS = {
  DASHBOARD: "dashboard",
  CREATE: "create",
  EDIT: "edit",
  PRINT_BLANK: "print_blank"
};

export default function App() {
  const [view, setView] = useState(VIEWS.DASHBOARD);
  const [jobCards, setJobCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "light";
  });

  // Apply Theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Load Job Cards
  const loadCards = async () => {
    setLoading(true);
    try {
      const data = await getJobCards();
      setJobCards(data);
    } catch (e) {
      console.error("Error loading job cards:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCards();
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === "light" ? "dark" : "light"));
  };

  const handleCreateCard = () => {
    setSelectedCard(null);
    setView(VIEWS.CREATE);
  };

  const handleEditCard = (card) => {
    setSelectedCard(card);
    setView(VIEWS.EDIT);
  };

  const handlePrintBlank = () => {
    setSelectedCard(null);
    setView(VIEWS.PRINT_BLANK);
  };

  const handleSaveCard = async (cardData) => {
    try {
      await saveJobCard(cardData);
      await loadCards();
      setView(VIEWS.DASHBOARD);
    } catch (e) {
      console.error("Error saving card:", e);
      alert("Failed to save Job Card. See console for details.");
    }
  };

  const handleDeleteCard = async (id) => {
    try {
      await deleteJobCard(id);
      await loadCards();
    } catch (e) {
      console.error("Error deleting card:", e);
      alert("Failed to delete Job Card.");
    }
  };

  const handleConfigUpdated = () => {
    loadCards();
  };

  return (
    <div className="app-container">
      {/* Navbar UI (Hidden when printing) */}
      <header className="no-print" style={{ 
        borderBottom: "1px solid var(--border-color)", 
        backgroundColor: "var(--bg-secondary)",
        padding: "1rem 2rem",
        position: "sticky",
        top: 0,
        zIndex: 99
      }}>
        <div className="flex justify-between align-center" style={{ maxWidth: "1240px", margin: "0 auto" }}>
          
          <div className="flex align-center gap-2" style={{ cursor: "pointer" }} onClick={() => setView(VIEWS.DASHBOARD)}>
            <div style={{ 
              backgroundColor: "var(--primary-glow)", 
              color: "var(--primary-light)", 
              padding: "0.5rem", 
              borderRadius: "var(--radius-sm)",
              display: "flex"
            }}>
              <Database size={20} />
            </div>
            <div>
              <span style={{ 
                fontFamily: "var(--font-heading)", 
                fontWeight: 800, 
                fontSize: "1.2rem",
                letterSpacing: "-0.02em",
                color: "var(--text-primary)"
              }}>
                Amiventia's <span style={{ color: "var(--primary-light)" }}>The Health Farm</span>
              </span>
              <span style={{ fontSize: "0.75rem", display: "block", color: "var(--text-tertiary)", marginTop: "-3px" }}>
                Daily Operations Manager
              </span>
            </div>
          </div>

          <div className="flex align-center gap-2">
            {/* Theme Toggle */}
            <button 
              className="btn btn-secondary btn-icon-only" 
              onClick={toggleTheme}
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              style={{ borderRadius: "50%" }}
            >
              {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="container">
        {loading && view === VIEWS.DASHBOARD ? (
          <div className="no-print" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "6rem 0" }}>
            <div style={{ 
              width: "40px", 
              height: "40px", 
              border: "3px solid var(--border-color)", 
              borderTopColor: "var(--primary-light)", 
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              marginBottom: "1rem"
            }} />
            <p style={{ color: "var(--text-secondary)", fontWeight: 500 }}>Retrieving Job Cards...</p>
            <style dangerouslySetInnerHTML={{__html: `
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}} />
          </div>
        ) : (
          <>
            {view === VIEWS.DASHBOARD && (
              <Dashboard 
                jobCards={jobCards}
                onEditCard={handleEditCard}
                onCreateCard={handleCreateCard}
                onDeleteCard={handleDeleteCard}
                onPrintBlank={handlePrintBlank}
                onOpenSettings={() => setIsSettingsOpen(true)}
              />
            )}

            {view === VIEWS.CREATE && (
              <JobCardForm 
                onSave={handleSaveCard}
                onBack={() => setView(VIEWS.DASHBOARD)}
              />
            )}

            {view === VIEWS.EDIT && (
              <JobCardForm 
                card={selectedCard}
                onSave={handleSaveCard}
                onBack={() => setView(VIEWS.DASHBOARD)}
              />
            )}

            {view === VIEWS.PRINT_BLANK && (
              <JobCardForm 
                isBlankPrint={true}
                onBack={() => setView(VIEWS.DASHBOARD)}
              />
            )}
          </>
        )}
      </main>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onConfigUpdated={handleConfigUpdated}
      />
    </div>
  );
}
