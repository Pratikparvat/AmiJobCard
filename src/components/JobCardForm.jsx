import React, { useState, useEffect } from "react";
import { 
  Clipboard, 
  Trash2, 
  Plus, 
  Printer, 
  Save, 
  ArrowLeft, 
  Layers, 
  Package, 
  AlertTriangle, 
  CheckCircle,
  FileCheck2
} from "lucide-react";

const INITIAL_INGREDIENTS = Array.from({ length: 7 }, () => ({
  name: "",
  supplier: "",
  quantity: "",
  unit: "kg",
  costPerUnit: "",
  totalCost: ""
}));

const INITIAL_STEPS = [
  { stepNum: 1, processName: "Weighing & Pre-hydration", duration: "", notes: "" },
  { stepNum: 2, processName: "Ingredient Mixing", duration: "", notes: "" },
  { stepNum: 3, processName: "Bulk Fermentation", duration: "", notes: "" },
  { stepNum: 4, processName: "Portioning & Shaping", duration: "", notes: "" },
  { stepNum: 5, processName: "Final Proofing", duration: "", notes: "" },
  { stepNum: 6, processName: "Baking / Thermal Processing", duration: "", notes: "" },
  { stepNum: 7, processName: "Quality Inspection", duration: "", notes: "" },
  { stepNum: 8, processName: "Packaging & Labeling", duration: "", notes: "" }
];

export default function JobCardForm({ card, onSave, onBack, isBlankPrint = false }) {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    shift: "Day",
    operatorName: "",
    productName: "",
    batchId: "",
    batchSize: "",
    expectedYield: "",
    actualYield: "",
    yieldEfficiency: "0.0",
    ingredients: INITIAL_INGREDIENTS,
    steps: INITIAL_STEPS,
    qc: {
      quality: "Good",
      hygieneIssues: false,
      comments: ""
    },
    signOff: {
      preparedBy: { name: "", date: "" },
      verifiedBy: { name: "", date: "" },
      approvedBy: { name: "", date: "" }
    }
  });

  // Load existing card if editing
  useEffect(() => {
    if (card) {
      setFormData({
        ...card,
        ingredients: card.ingredients || INITIAL_INGREDIENTS,
        steps: card.steps || INITIAL_STEPS,
        qc: card.qc || { quality: "Good", hygieneIssues: false, comments: "" },
        signOff: card.signOff || {
          preparedBy: { name: "", date: "" },
          verifiedBy: { name: "", date: "" },
          approvedBy: { name: "", date: "" }
        }
      });
    } else if (isBlankPrint) {
      // Clear values for blank print mode
      setFormData({
        date: "",
        shift: "",
        operatorName: "",
        productName: "",
        batchId: "",
        batchSize: "",
        expectedYield: "",
        actualYield: "",
        yieldEfficiency: "",
        ingredients: Array.from({ length: 7 }, () => ({
          name: "",
          supplier: "",
          quantity: "",
          unit: "",
          costPerUnit: "",
          totalCost: ""
        })),
        steps: INITIAL_STEPS.map(s => ({ ...s, duration: "", notes: "" })),
        qc: {
          quality: "",
          hygieneIssues: false,
          comments: ""
        },
        signOff: {
          preparedBy: { name: "", date: "" },
          verifiedBy: { name: "", date: "" },
          approvedBy: { name: "", date: "" }
        }
      });
    }
  }, [card, isBlankPrint]);

  // Handle auto-calculating yield efficiency
  useEffect(() => {
    if (isBlankPrint) return;
    
    const expected = Number(formData.expectedYield);
    const actual = Number(formData.actualYield);
    
    if (expected > 0 && actual >= 0) {
      const efficiency = ((actual / expected) * 100).toFixed(1);
      setFormData(prev => ({ ...prev, yieldEfficiency: efficiency }));
    } else {
      setFormData(prev => ({ ...prev, yieldEfficiency: "0.0" }));
    }
  }, [formData.expectedYield, formData.actualYield, isBlankPrint]);

  // Print automatically in blank print mode
  useEffect(() => {
    if (isBlankPrint) {
      const timer = setTimeout(() => {
        window.print();
        onBack();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isBlankPrint, onBack]);

  const handleBasicChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Ingredient handlers
  const handleIngredientChange = (index, field, value) => {
    const updatedIngredients = [...formData.ingredients];
    updatedIngredients[index][field] = value;
    
    // Auto-calculate total cost for this row
    if (field === "quantity" || field === "costPerUnit") {
      const qty = Number(updatedIngredients[index].quantity) || 0;
      const cost = Number(updatedIngredients[index].costPerUnit) || 0;
      updatedIngredients[index].totalCost = qty > 0 && cost > 0 ? (qty * cost).toFixed(2) : "";
    }
    
    setFormData(prev => ({ ...prev, ingredients: updatedIngredients }));
  };

  const addIngredientRow = () => {
    setFormData(prev => ({
      ...prev,
      ingredients: [
        ...prev.ingredients,
        { name: "", supplier: "", quantity: "", unit: "kg", costPerUnit: "", totalCost: "" }
      ]
    }));
  };

  const removeIngredientRow = (index) => {
    if (formData.ingredients.length <= 1) return;
    const filtered = formData.ingredients.filter((_, idx) => idx !== index);
    setFormData(prev => ({ ...prev, ingredients: filtered }));
  };

  // Steps handlers
  const handleStepChange = (index, field, value) => {
    const updatedSteps = [...formData.steps];
    updatedSteps[index][field] = value;
    setFormData(prev => ({ ...prev, steps: updatedSteps }));
  };

  // QC handlers
  const handleQcChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      qc: { ...prev.qc, [field]: value }
    }));
  };

  // Sign-off handlers
  const handleSignOffChange = (role, field, value) => {
    setFormData(prev => ({
      ...prev,
      signOff: {
        ...prev.signOff,
        [role]: { ...prev.signOff[role], [field]: value }
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.productName) {
      alert("Product Name is required.");
      return;
    }
    if (!formData.batchId) {
      alert("Batch ID/Number is required.");
      return;
    }
    onSave(formData);
  };

  const triggerPrint = () => {
    window.print();
  };

  // Calculate totals for ingredients
  const totalIngredientQuantity = formData.ingredients
    .reduce((sum, ing) => sum + (Number(ing.quantity) || 0), 0)
    .toFixed(2);

  const totalIngredientCost = formData.ingredients
    .reduce((sum, ing) => sum + (Number(ing.totalCost) || 0), 0)
    .toFixed(2);

  return (
    <form onSubmit={handleSubmit} className="job-card-form">
      {/* Top action bar */}
      <div className="form-nav-bar no-print">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex gap-2 form-nav-buttons">
          <button type="button" className="btn btn-secondary" onClick={triggerPrint}>
            <Printer size={16} />
            <span>Print Current Card</span>
          </button>
          <button type="submit" className="btn btn-primary">
            <Save size={16} />
            <span>Save Job Card</span>
          </button>
        </div>
      </div>

      {/* Main card body starts here */}
      <div className="job-card-print-container">
        
        {/* Card Header for Printing */}
        <div style={{ textAlign: "center", marginBottom: "2rem", borderBottom: "3px double var(--primary)", paddingBottom: "1rem" }}>
          <h1 style={{ color: "var(--primary)", fontSize: "2rem", fontFamily: "var(--font-heading)" }}>DAILY JOB CARD</h1>
          <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", letterSpacing: "0.05em", textTransform: "uppercase" }}>
            Food Production & Quality Control Tracking
          </p>
        </div>

        {/* 1. Basic Information Section */}
        <div className="form-section">
          <div className="section-header">
            <Clipboard className="section-header-icon" />
            <h2>1. Basic Information</h2>
          </div>
          <div className="section-body">
            <div className="form-grid-4">
              <div className="form-group">
                <label className="form-label">Date</label>
                <input 
                  type="date" 
                  name="date" 
                  value={formData.date} 
                  onChange={handleBasicChange} 
                  className="form-control" 
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Shift</label>
                <select 
                  name="shift" 
                  value={formData.shift} 
                  onChange={handleBasicChange} 
                  className="form-control"
                >
                  <option value="">-- Select Shift --</option>
                  <option value="Day">Day Shift</option>
                  <option value="Night">Night Shift</option>
                  <option value="Swing">Swing Shift</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Operator Name</label>
                <input 
                  type="text" 
                  name="operatorName" 
                  value={formData.operatorName} 
                  onChange={handleBasicChange} 
                  className="form-control" 
                  placeholder="Enter operator name"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input 
                  type="text" 
                  name="productName" 
                  value={formData.productName} 
                  onChange={handleBasicChange} 
                  className="form-control" 
                  placeholder="e.g. Sourdough Loaf"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Batch Details */}
        <div className="form-section">
          <div className="section-header">
            <Layers className="section-header-icon" />
            <h2>2. Batch Details</h2>
          </div>
          <div className="section-body">
            <div className="form-grid-4">
              <div className="form-group">
                <label className="form-label">Batch ID / Number</label>
                <input 
                  type="text" 
                  name="batchId" 
                  value={formData.batchId} 
                  onChange={handleBasicChange} 
                  className="form-control" 
                  placeholder="e.g. BATCH-2026-001"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Total Batch Size</label>
                <input 
                  type="number" 
                  name="batchSize" 
                  value={formData.batchSize} 
                  onChange={handleBasicChange} 
                  className="form-control" 
                  placeholder="Batch size (e.g. 100)"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Expected Yield</label>
                <input 
                  type="number" 
                  name="expectedYield" 
                  value={formData.expectedYield} 
                  onChange={handleBasicChange} 
                  className="form-control" 
                  placeholder="Expected count/units"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Actual Yield</label>
                <input 
                  type="number" 
                  name="actualYield" 
                  value={formData.actualYield} 
                  onChange={handleBasicChange} 
                  className="form-control" 
                  placeholder="Actual count/units"
                />
              </div>
            </div>
            
            {!isBlankPrint && (
              <div className="stats-detail" style={{ marginTop: "1rem", display: "flex", justifyContent: "flex-end" }}>
                <div style={{ padding: "0.5rem 1rem", background: "var(--bg-tertiary)", borderRadius: "var(--radius-sm)" }}>
                  <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-secondary)", marginRight: "0.5rem" }}>
                    Production Yield Efficiency:
                  </span>
                  <span style={{ 
                    fontWeight: 700, 
                    fontSize: "1.1rem", 
                    color: Number(formData.yieldEfficiency) >= 95 ? "var(--success)" : "var(--text-primary)" 
                  }}>
                    {formData.yieldEfficiency}%
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3. Raw Materials & Ingredients Table */}
        <div className="form-section">
          <div className="section-header">
            <Package className="section-header-icon" />
            <h2>3. Raw Materials & Ingredients</h2>
          </div>
          <div className="section-body" style={{ padding: "1rem" }}>
            <div className="form-table-container">
              <table className="form-table">
                <thead>
                  <tr>
                    <th>Ingredient Name</th>
                    <th>Supplier Information</th>
                    <th style={{ width: "120px" }}>Qty Purchased</th>
                    <th style={{ width: "100px" }}>Unit</th>
                    <th style={{ width: "130px" }}>Cost per Unit ($)</th>
                    <th style={{ width: "130px" }}>Total Cost ($)</th>
                    <th className="no-print" style={{ width: "50px", textAlign: "center" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {formData.ingredients.map((ing, idx) => (
                    <tr key={idx}>
                      <td>
                        <input 
                          type="text" 
                          value={ing.name} 
                          onChange={(e) => handleIngredientChange(idx, "name", e.target.value)}
                          className="form-control"
                          placeholder="e.g. Wheat Flour"
                        />
                      </td>
                      <td>
                        <input 
                          type="text" 
                          value={ing.supplier} 
                          onChange={(e) => handleIngredientChange(idx, "supplier", e.target.value)}
                          className="form-control"
                          placeholder="Supplier Name"
                        />
                      </td>
                      <td>
                        <input 
                          type="number" 
                          step="any"
                          value={ing.quantity} 
                          onChange={(e) => handleIngredientChange(idx, "quantity", e.target.value)}
                          className="form-control"
                          placeholder="0.00"
                        />
                      </td>
                      <td>
                        <input 
                          type="text" 
                          value={ing.unit} 
                          onChange={(e) => handleIngredientChange(idx, "unit", e.target.value)}
                          className="form-control"
                          placeholder="kg, L, units"
                        />
                      </td>
                      <td>
                        <input 
                          type="number" 
                          step="any"
                          value={ing.costPerUnit} 
                          onChange={(e) => handleIngredientChange(idx, "costPerUnit", e.target.value)}
                          className="form-control"
                          placeholder="0.00"
                        />
                      </td>
                      <td>
                        <input 
                          type="number" 
                          value={ing.totalCost} 
                          className="form-control form-control-readonly" 
                          placeholder="0.00"
                          readOnly
                        />
                      </td>
                      <td className="no-print" style={{ textAlign: "center" }}>
                        <button 
                          type="button" 
                          className="btn-danger btn-icon-only remove-row-btn" 
                          style={{ padding: "0.25rem", borderRadius: "var(--radius-sm)" }}
                          onClick={() => removeIngredientRow(idx)}
                          disabled={formData.ingredients.length <= 1}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between align-center gap-2" style={{ marginTop: "0.75rem", flexWrap: "wrap" }}>
              <button 
                type="button" 
                className="btn btn-secondary btn-icon-only no-print add-row-btn" 
                onClick={addIngredientRow}
                style={{ padding: "0.5rem 1rem" }}
              >
                <Plus size={16} />
                <span style={{ fontSize: "0.875rem" }}>Add Ingredient Row</span>
              </button>
              
              {!isBlankPrint && (
                <div style={{ display: "flex", gap: "1.5rem" }}>
                  <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", fontWeight: 500 }}>
                    Total Quantity: <strong style={{ color: "var(--text-primary)" }}>{totalIngredientQuantity}</strong>
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", fontWeight: 500 }}>
                    Total Ingredients Cost: <strong style={{ color: "var(--primary-light)" }}>${totalIngredientCost}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4. Batch Preparation Steps */}
        <div className="form-section">
          <div className="section-header">
            <Clipboard className="section-header-icon" />
            <h2>4. Batch Preparation Steps</h2>
          </div>
          <div className="section-body" style={{ padding: "1rem" }}>
            <div className="form-table-container">
              <table className="form-table steps-table">
                <thead>
                  <tr>
                    <th style={{ width: "60px", textAlign: "center" }}>Step</th>
                    <th style={{ width: "260px" }}>Process Description</th>
                    <th style={{ width: "150px" }}>Time/Duration</th>
                    <th>Notes / Issues Encountered</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.steps.map((step, idx) => (
                    <tr key={idx}>
                      <td style={{ textAlign: "center", fontWeight: 700, color: "var(--primary)" }}>{step.stepNum}</td>
                      <td>
                        <input 
                          type="text" 
                          value={step.processName} 
                          onChange={(e) => handleStepChange(idx, "processName", e.target.value)}
                          className="form-control"
                          style={{ fontWeight: 500 }}
                          placeholder="Process description"
                        />
                      </td>
                      <td>
                        <input 
                          type="text" 
                          value={step.duration} 
                          onChange={(e) => handleStepChange(idx, "duration", e.target.value)}
                          className="form-control"
                          placeholder="e.g. 45 mins"
                        />
                      </td>
                      <td>
                        <input 
                          type="text" 
                          value={step.notes} 
                          onChange={(e) => handleStepChange(idx, "notes", e.target.value)}
                          className="form-control"
                          placeholder="Record any issues, temps, values..."
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 5. Quality Control & Observations */}
        <div className="form-section">
          <div className="section-header">
            <CheckCircle className="section-header-icon" />
            <h2>5. Quality Control & Observations</h2>
          </div>
          <div className="section-body flex flex-col gap-3">
            <div className="form-group">
              <label className="form-label">Batch Quality Assessment</label>
              <div className="qc-selector">
                <div className="qc-option">
                  <input 
                    type="radio" 
                    id="qc-good" 
                    name="quality" 
                    value="Good" 
                    checked={formData.qc.quality === "Good"}
                    onChange={() => handleQcChange("quality", "Good")}
                  />
                  <label htmlFor="qc-good" className="qc-label qc-good">
                    <CheckCircle size={20} />
                    Good
                  </label>
                </div>
                
                <div className="qc-option">
                  <input 
                    type="radio" 
                    id="qc-avg" 
                    name="quality" 
                    value="Average"
                    checked={formData.qc.quality === "Average"}
                    onChange={() => handleQcChange("quality", "Average")}
                  />
                  <label htmlFor="qc-avg" className="qc-label qc-average">
                    <Layers size={20} />
                    Average
                  </label>
                </div>

                <div className="qc-option">
                  <input 
                    type="radio" 
                    id="qc-poor" 
                    name="quality" 
                    value="Poor"
                    checked={formData.qc.quality === "Poor"}
                    onChange={() => handleQcChange("quality", "Poor")}
                  />
                  <label htmlFor="qc-poor" className="qc-label qc-poor">
                    <AlertTriangle size={20} />
                    Poor
                  </label>
                </div>
              </div>
            </div>

            <div className="form-grid-3" style={{ gridTemplateColumns: "1fr", gap: "1rem" }}>
              <div className="flex align-center gap-1" style={{ padding: "0.25rem 0" }}>
                <input 
                  type="checkbox" 
                  id="hygieneIssues" 
                  checked={formData.qc.hygieneIssues}
                  onChange={(e) => handleQcChange("hygieneIssues", e.target.checked)}
                  style={{ width: "1.1rem", height: "1.1rem", cursor: "pointer" }}
                />
                <label htmlFor="hygieneIssues" className="form-label" style={{ cursor: "pointer" }}>
                  Hygiene or sanitation issues encountered during batch run
                </label>
              </div>

              <div className="form-group">
                <label className="form-label">Observations & Comments</label>
                <textarea 
                  rows="3" 
                  className="form-control" 
                  placeholder="Record product consistency, color, flavor, or equipment details..."
                  value={formData.qc.comments}
                  onChange={(e) => handleQcChange("comments", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 6. Sign-Off Section */}
        <div className="form-section">
          <div className="section-header">
            <FileCheck2 className="section-header-icon" />
            <h2>6. Sign-Off & Verification</h2>
          </div>
          <div className="section-body">
            <div className="signoff-grid">
              
              <div className="signoff-col">
                <div className="signoff-title">Prepared By</div>
                <div className="form-group" style={{ marginBottom: "0.5rem" }}>
                  <label className="form-label">Operator Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={formData.signOff.preparedBy.name}
                    onChange={(e) => handleSignOffChange("preparedBy", "name", e.target.value)}
                    placeholder="Signature/Name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={formData.signOff.preparedBy.date}
                    onChange={(e) => handleSignOffChange("preparedBy", "date", e.target.value)}
                  />
                </div>
                <div className="signature-line">
                  <span>Authorized Signature</span>
                </div>
              </div>

              <div className="signoff-col">
                <div className="signoff-title">Verified By</div>
                <div className="form-group" style={{ marginBottom: "0.5rem" }}>
                  <label className="form-label">QA/Supervisor Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={formData.signOff.verifiedBy.name}
                    onChange={(e) => handleSignOffChange("verifiedBy", "name", e.target.value)}
                    placeholder="Signature/Name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={formData.signOff.verifiedBy.date}
                    onChange={(e) => handleSignOffChange("verifiedBy", "date", e.target.value)}
                  />
                </div>
                <div className="signature-line">
                  <span>Authorized Signature</span>
                </div>
              </div>

              <div className="signoff-col">
                <div className="signoff-title">Approved By</div>
                <div className="form-group" style={{ marginBottom: "0.5rem" }}>
                  <label className="form-label">Manager Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={formData.signOff.approvedBy.name}
                    onChange={(e) => handleSignOffChange("approvedBy", "name", e.target.value)}
                    placeholder="Signature/Name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={formData.signOff.approvedBy.date}
                    onChange={(e) => handleSignOffChange("approvedBy", "date", e.target.value)}
                  />
                </div>
                <div className="signature-line">
                  <span>Authorized Signature</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* 7. Compliance Footer */}
        <div className="compliance-footer">
          <p>⚠️ <strong>COMPLIANCE REMINDER:</strong> This Job Card is a regulatory log. All record data must be accurate, entered in real-time, and retained according to HACCP / food hygiene standards.</p>
        </div>

      </div>

      {/* Sticky Bottom Actions Bar */}
      <div className="form-actions-bar no-print">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Cancel</span>
        </button>

        <div className="flex gap-2">
          <button type="button" className="btn btn-secondary" onClick={triggerPrint}>
            <Printer size={16} />
            <span>Print Layout</span>
          </button>
          <button type="submit" className="btn btn-primary">
            <Save size={16} />
            <span>Save Record</span>
          </button>
        </div>
      </div>
    </form>
  );
}
