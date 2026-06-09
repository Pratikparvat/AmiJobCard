import React, { useState, useEffect } from "react";
import { X, Database, ShieldAlert, CheckCircle2 } from "lucide-react";
import { initializeFirebase, isFirebaseActive } from "../services/db";

export default function SettingsModal({ isOpen, onClose, onConfigUpdated }) {
  const [config, setConfig] = useState({
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  });
  
  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    const saved = localStorage.getItem("firebase_config");
    if (saved) {
      try {
        setConfig(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading config", e);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setConfig(prev => ({ ...prev, [name]: value.trim() }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    
    // Check if configuration is empty (revert to local db)
    const isEmpty = Object.values(config).every(val => val === "");
    
    if (isEmpty) {
      localStorage.removeItem("firebase_config");
      initializeFirebase(null);
      setStatus({
        type: "success",
        message: "Switched to Local Database Mode (LocalStorage)."
      });
      setTimeout(() => {
        onConfigUpdated();
        onClose();
        setStatus({ type: "", message: "" });
      }, 1500);
      return;
    }

    // Basic validation
    if (!config.apiKey || !config.projectId) {
      setStatus({
        type: "error",
        message: "API Key and Project ID are required for Firebase connection."
      });
      return;
    }

    // Initialize Firebase
    const success = initializeFirebase(config);
    if (success) {
      localStorage.setItem("firebase_config", JSON.stringify(config));
      setStatus({
        type: "success",
        message: "Firebase connected successfully!"
      });
      setTimeout(() => {
        onConfigUpdated();
        onClose();
        setStatus({ type: "", message: "" });
      }, 1500);
    } else {
      setStatus({
        type: "error",
        message: "Failed to connect to Firebase. Check console for errors."
      });
    }
  };

  const handleClear = () => {
    setConfig({
      apiKey: "",
      authDomain: "",
      projectId: "",
      storageBucket: "",
      messagingSenderId: "",
      appId: ""
    });
    setStatus({
      type: "info",
      message: "Form cleared. Save to switch back to Local Database mode."
    });
  };

  return (
    <div className="modal-overlay no-print" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex align-center gap-2">
            <Database size={20} />
            <h2 style={{ fontSize: "1.25rem", margin: 0 }}>Firebase Integration Settings</h2>
          </div>
          <button className="btn-icon-only btn-secondary" onClick={onClose} style={{ padding: "0.25rem" }}>
            <X size={18} />
          </button>
        </div>
        
        <form onSubmit={handleSave}>
          <div className="modal-body flex flex-col gap-3">
            <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
              Configure your food business Firebase Firestore backend. Leaving all fields blank will store all Job Cards locally in your browser's <strong>localStorage</strong>.
            </p>

            {status.message && (
              <div className={`flex align-center gap-2 badge`} style={{ 
                padding: "0.75rem", 
                borderRadius: "var(--radius-sm)",
                backgroundColor: status.type === "success" ? "var(--success-bg)" : status.type === "error" ? "var(--danger-bg)" : "var(--bg-tertiary)",
                color: status.type === "success" ? "var(--success)" : status.type === "error" ? "var(--danger)" : "var(--text-secondary)",
                display: "flex",
                width: "100%",
                textTransform: "none",
                fontWeight: 500
              }}>
                {status.type === "success" ? <CheckCircle2 size={18} /> : <ShieldAlert size={18} />}
                <span>{status.message}</span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">API Key</label>
              <input 
                type="text" 
                name="apiKey" 
                value={config.apiKey}
                onChange={handleInputChange}
                className="form-control"
                placeholder="AIzaSy..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Project ID</label>
              <input 
                type="text" 
                name="projectId" 
                value={config.projectId}
                onChange={handleInputChange}
                className="form-control"
                placeholder="my-food-app-123"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Auth Domain</label>
              <input 
                type="text" 
                name="authDomain" 
                value={config.authDomain}
                onChange={handleInputChange}
                className="form-control"
                placeholder="my-food-app-123.firebaseapp.com"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Storage Bucket</label>
              <input 
                type="text" 
                name="storageBucket" 
                value={config.storageBucket}
                onChange={handleInputChange}
                className="form-control"
                placeholder="my-food-app-123.appspot.com"
              />
            </div>

            <div className="form-grid-3" style={{ gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="form-group">
                <label className="form-label">Messaging Sender ID</label>
                <input 
                  type="text" 
                  name="messagingSenderId" 
                  value={config.messagingSenderId}
                  onChange={handleInputChange}
                  className="form-control"
                  placeholder="8291038..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">App ID</label>
                <input 
                  type="text" 
                  name="appId" 
                  value={config.appId}
                  onChange={handleInputChange}
                  className="form-control"
                  placeholder="1:8291038:web:7263b..."
                />
              </div>
            </div>
          </div>
          
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={handleClear}>Clear Config</button>
            <button type="submit" className="btn btn-primary">Save & Connect</button>
          </div>
        </form>
      </div>
    </div>
  );
}
