import React, { useState } from "react";
import { 
  Plus, 
  Search, 
  Printer, 
  Edit, 
  Trash2, 
  TrendingUp, 
  DollarSign, 
  ClipboardList,
  CheckCircle,
  Wifi,
  WifiOff,
  Settings
} from "lucide-react";
import { isFirebaseActive } from "../services/db";

export default function Dashboard({ 
  jobCards, 
  onEditCard, 
  onCreateCard, 
  onDeleteCard, 
  onPrintBlank,
  onOpenSettings 
}) {
  const [search, setSearch] = useState("");
  const [shiftFilter, setShiftFilter] = useState("");
  const [qualityFilter, setQualityFilter] = useState("");
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");

  const isConnected = isFirebaseActive();

  // Filter cards
  const filteredCards = jobCards.filter((card) => {
    const searchLower = search.toLowerCase();
    const matchesSearch = 
      (card.productName || "").toLowerCase().includes(searchLower) ||
      (card.operatorName || "").toLowerCase().includes(searchLower) ||
      (card.batchId || "").toLowerCase().includes(searchLower);

    const matchesShift = shiftFilter ? card.shift === shiftFilter : true;
    const matchesQuality = qualityFilter ? card.qc?.quality === qualityFilter : true;
    
    let matchesDate = true;
    if (dateStart) {
      matchesDate = matchesDate && card.date >= dateStart;
    }
    if (dateEnd) {
      matchesDate = matchesDate && card.date <= dateEnd;
    }

    return matchesSearch && matchesShift && matchesQuality && matchesDate;
  });

  // Calculate Metrics
  const totalBatches = filteredCards.length;
  
  const totalCost = filteredCards.reduce((sum, card) => {
    const cardCost = card.ingredients?.reduce((s, ing) => s + (Number(ing.totalCost) || 0), 0) || 0;
    return sum + cardCost;
  }, 0);

  const avgEfficiency = totalBatches > 0 
    ? (filteredCards.reduce((sum, card) => sum + (Number(card.yieldEfficiency) || 0), 0) / totalBatches).toFixed(1)
    : "0.0";

  const goodQualityCount = filteredCards.filter(c => c.qc?.quality === "Good").length;
  const goodQualityPct = totalBatches > 0 
    ? ((goodQualityCount / totalBatches) * 100).toFixed(0) 
    : "0";

  return (
    <div className="dashboard-view">
      {/* Header Panel */}
      <div className="dashboard-header flex justify-between align-center gap-3 no-print" style={{ flexWrap: "wrap" }}>
        <div className="dashboard-title-group">
          <h1>Daily Job Cards</h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Food safety & production tracking dashboard
          </p>
        </div>
        
        <div className="dashboard-actions">
          {/* Connection badge */}
          <div 
            className="flex align-center gap-1" 
            style={{ 
              fontSize: "0.8125rem", 
              padding: "0.5rem 0.75rem", 
              borderRadius: "var(--radius-sm)",
              backgroundColor: isConnected ? "var(--success-bg)" : "var(--warning-bg)",
              color: isConnected ? "var(--success)" : "var(--warning)",
              fontWeight: 600,
              cursor: "pointer"
            }}
            onClick={onOpenSettings}
            title={isConnected ? "Synced with Firebase Firestore" : "Saving locally in browser storage"}
          >
            {isConnected ? (
              <>
                <Wifi size={14} />
                <span>Firebase Active</span>
              </>
            ) : (
              <>
                <WifiOff size={14} />
                <span>Offline (Local DB)</span>
              </>
            )}
          </div>

          <button className="btn btn-secondary" onClick={onOpenSettings}>
            <Settings size={18} />
            <span>Settings</span>
          </button>
          
          <button className="btn btn-secondary" onClick={onPrintBlank}>
            <Printer size={18} />
            <span>Print Blank Card</span>
          </button>

          <button className="btn btn-primary" onClick={onCreateCard}>
            <Plus size={18} />
            <span>New Job Card</span>
          </button>
        </div>
      </div>

      {/* Statistics Row */}
      <div className="stats-grid grid no-print">
        <div className="glass-card stat-card">
          <div className="stat-title flex align-center gap-1">
            <ClipboardList size={16} />
            <span>Total Batches</span>
          </div>
          <div className="stat-value">{totalBatches}</div>
          <div className="stat-desc">Filtered production runs</div>
        </div>

        <div className="glass-card stat-card success">
          <div className="stat-title flex align-center gap-1">
            <TrendingUp size={16} />
            <span>Avg Yield Efficiency</span>
          </div>
          <div className="stat-value">{avgEfficiency}%</div>
          <div className="stat-desc">Target yield vs. actual yield</div>
        </div>

        <div className="glass-card stat-card accent">
          <div className="stat-title flex align-center gap-1">
            <CheckCircle size={16} />
            <span>Good Quality Batches</span>
          </div>
          <div className="stat-value">{goodQualityPct}%</div>
          <div className="stat-desc">{goodQualityCount} of {totalBatches} rated Good</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-title flex align-center gap-1">
            <DollarSign size={16} />
            <span>Ingredients Spent</span>
          </div>
          <div className="stat-value">${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="stat-desc">Cumulative cost tracking</div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="glass-card controls-card no-print">
        <div className="controls-bar">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search product, operator, batch ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="select-filters-group">
            <select 
              className="filter-select" 
              value={shiftFilter} 
              onChange={(e) => setShiftFilter(e.target.value)}
            >
              <option value="">All Shifts</option>
              <option value="Day">Day Shift</option>
              <option value="Night">Night Shift</option>
              <option value="Swing">Swing Shift</option>
            </select>

            <select 
              className="filter-select" 
              value={qualityFilter} 
              onChange={(e) => setQualityFilter(e.target.value)}
            >
              <option value="">All Quality</option>
              <option value="Good">Good Quality</option>
              <option value="Average">Average Quality</option>
              <option value="Poor">Poor Quality</option>
            </select>
          </div>

          <div className="date-range-container flex align-center gap-1">
            <span className="date-range-label">Date Range:</span>
            <div className="date-inputs-group flex align-center gap-1">
              <input 
                type="date" 
                className="form-control date-field" 
                value={dateStart}
                onChange={(e) => setDateStart(e.target.value)}
              />
              <span className="date-separator">-</span>
              <input 
                type="date" 
                className="form-control date-field" 
                value={dateEnd}
                onChange={(e) => setDateEnd(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main List Table */}
      <div className="glass-card" style={{ padding: "0", overflow: "hidden" }}>
        {filteredCards.length > 0 ? (
          <div className="cards-table-container">
            <table className="cards-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Batch ID</th>
                  <th>Product Name</th>
                  <th>Operator</th>
                  <th style={{ textAlign: "center" }}>Shift</th>
                  <th style={{ textAlign: "right" }}>Efficiency</th>
                  <th style={{ textAlign: "center" }}>Quality</th>
                  <th className="no-print" style={{ textAlign: "right", width: "120px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCards.map((card) => {
                  const qcVal = card.qc?.quality || "Average";
                  let badgeClass = "badge-warning";
                  if (qcVal === "Good") badgeClass = "badge-success";
                  if (qcVal === "Poor") badgeClass = "badge-danger";

                  return (
                    <tr key={card.id}>
                      <td style={{ fontWeight: 600 }}>{card.date}</td>
                      <td style={{ fontFamily: "monospace", fontSize: "0.9rem" }}>{card.batchId || "N/A"}</td>
                      <td style={{ fontWeight: 500 }}>{card.productName || "Untitled Batch"}</td>
                      <td>{card.operatorName || "N/A"}</td>
                      <td style={{ textAlign: "center" }}>{card.shift || "N/A"}</td>
                      <td style={{ textAlign: "right", fontWeight: "bold", color: Number(card.yieldEfficiency) >= 95 ? "var(--success)" : "var(--text-primary)" }}>
                        {card.yieldEfficiency ? `${card.yieldEfficiency}%` : "0%"}
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <span className={`badge ${badgeClass}`}>{qcVal}</span>
                      </td>
                      <td className="no-print" style={{ textAlign: "right" }}>
                        <div className="flex gap-1" style={{ justifyContent: "flex-end" }}>
                          <button 
                            className="btn btn-secondary btn-icon-only" 
                            title="Edit Card"
                            onClick={() => onEditCard(card)}
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            className="btn btn-danger btn-icon-only" 
                            title="Delete Card"
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to delete Batch ID ${card.batchId}?`)) {
                                onDeleteCard(card.id);
                              }
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: "4rem 2rem", textAlign: "center", color: "var(--text-secondary)" }} className="no-print">
            <ClipboardList size={48} style={{ color: "var(--text-tertiary)", marginBottom: "1rem" }} />
            <h3>No Job Cards Found</h3>
            <p style={{ fontSize: "0.875rem", marginTop: "0.25rem", marginBottom: "1.5rem" }}>
              Try adjusting your search criteria or create a new job card record.
            </p>
            <button className="btn btn-primary" onClick={onCreateCard}>
              <Plus size={16} />
              <span>Create New Card</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
