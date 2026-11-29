import { Router } from "express";
import { db } from "../db.js";
import { calculateRisk } from "../riskEngine.js";

const router = Router();
const allowedTypes = ["Transformer","Circuit Breaker","Switchgear","Generator","Other"];
const num = (v, fallback=0) => Number.isFinite(Number(v)) ? Number(v) : fallback;
const getMaintenance = (id) => db.prepare("SELECT * FROM maintenance_records WHERE assetId=? ORDER BY maintenanceDate DESC").all(id);
const withRisk = (asset) => ({ ...asset, ...calculateRisk(asset, getMaintenance(asset.id)) });

router.get("/health", (_req,res) => res.json({ status:"ok", service:"GridAsset API" }));

router.get("/dashboard", (_req,res) => {
  const assets = db.prepare("SELECT * FROM assets").all().map(withRisk);
  const counts = { total:assets.length, critical:0, high:0, medium:0, low:0 };
  assets.forEach(a => counts[a.priority.toLowerCase()]++);
  const due = db.prepare("SELECT COUNT(*) AS n FROM assets WHERE nextMaintenanceDate IS NOT NULL AND date(nextMaintenanceDate) <= date('now','+30 day')").get().n;
  const typeBreakdown = db.prepare("SELECT assetType AS name, COUNT(*) AS value FROM assets GROUP BY assetType").all();
  const riskDistribution = ["Critical","High","Medium","Low"].map(name => ({ name, value: counts[name.toLowerCase()] }));
  const recent = db.prepare(`SELECT m.*, a.assetCode, a.name AS assetName FROM maintenance_records m JOIN assets a ON a.id=m.assetId ORDER BY m.maintenanceDate DESC LIMIT 5`).all();
  res.json({ counts, dueMaintenance:due, typeBreakdown, riskDistribution, topRisks:assets.sort((a,b)=>b.riskScore-a.riskScore).slice(0,5), recentMaintenance:recent });
});

router.get("/assets", (req,res) => {
  const q = String(req.query.search || "").trim().toLowerCase();
  const type = String(req.query.type || "");
  let assets = db.prepare("SELECT a.*, s.name AS substationName FROM assets a LEFT JOIN substations s ON s.id=a.substationId ORDER BY a.assetCode").all();
  if (q) assets = assets.filter(a => [a.assetCode,a.name,a.assetType,a.manufacturer,a.substationName].join(" ").toLowerCase().includes(q));
  if (type && type !== "All") assets = assets.filter(a => a.assetType === type);
  res.json(assets.map(withRisk));
});

router.get("/assets/:id", (req,res) => {
  const asset = db.prepare("SELECT a.*, s.name AS substationName, s.location AS substationLocation, s.voltageLevel FROM assets a LEFT JOIN substations s ON s.id=a.substationId WHERE a.id=?").get(req.params.id);
  if (!asset) return res.status(404).json({ error:"Asset not found" });
  res.json({ ...withRisk(asset), maintenance:getMaintenance(asset.id) });
});

router.post("/assets", (req,res) => {
  const b = req.body || {};
  const required = ["assetCode","name","assetType","installationDate"];
  const missing = required.filter(k => !String(b[k] || "").trim());
  if (missing.length) return res.status(400).json({ error:`Required fields: ${missing.join(", ")}` });
  if (!allowedTypes.includes(b.assetType)) return res.status(400).json({ error:"Invalid asset type" });
  try {
    const result = db.prepare(`INSERT INTO assets (assetCode,name,assetType,manufacturer,installationDate,usefulLifeYears,conditionScore,criticality,loadLevel,redundancy,failureCount,status,substationId,notes,nextMaintenanceDate)
      VALUES (@assetCode,@name,@assetType,@manufacturer,@installationDate,@usefulLifeYears,@conditionScore,@criticality,@loadLevel,@redundancy,@failureCount,@status,@substationId,@notes,@nextMaintenanceDate)`).run({
      assetCode:String(b.assetCode).trim(),name:String(b.name).trim(),assetType:b.assetType,manufacturer:b.manufacturer||"",installationDate:b.installationDate,
      usefulLifeYears:num(b.usefulLifeYears,30),conditionScore:num(b.conditionScore,30),criticality:num(b.criticality,50),loadLevel:num(b.loadLevel,50),redundancy:num(b.redundancy,50),failureCount:num(b.failureCount,0),
      status:b.status||"Active",substationId:b.substationId ? num(b.substationId) : null,notes:b.notes||"",nextMaintenanceDate:b.nextMaintenanceDate||null
    });
    res.status(201).json(withRisk(db.prepare("SELECT * FROM assets WHERE id=?").get(result.lastInsertRowid)));
  } catch (e) {
    res.status(400).json({ error:e.message.includes("UNIQUE") ? "Asset code already exists" : "Could not create asset" });
  }
});

router.put("/assets/:id", (req,res) => {
  const existing = db.prepare("SELECT * FROM assets WHERE id=?").get(req.params.id);
  if (!existing) return res.status(404).json({ error:"Asset not found" });
  const b = req.body || {};
  const fields = ["assetCode","name","assetType","manufacturer","installationDate","usefulLifeYears","conditionScore","criticality","loadLevel","redundancy","failureCount","status","substationId","notes","nextMaintenanceDate"];
  const merged = { ...existing, ...b };
  if (!String(merged.assetCode||"").trim() || !String(merged.name||"").trim() || !allowedTypes.includes(merged.assetType)) return res.status(400).json({error:"Valid asset code, name and type are required"});
  try {
    db.prepare(`UPDATE assets SET assetCode=@assetCode,name=@name,assetType=@assetType,manufacturer=@manufacturer,installationDate=@installationDate,usefulLifeYears=@usefulLifeYears,conditionScore=@conditionScore,criticality=@criticality,loadLevel=@loadLevel,redundancy=@redundancy,failureCount=@failureCount,status=@status,substationId=@substationId,notes=@notes,nextMaintenanceDate=@nextMaintenanceDate WHERE id=@id`).run({
      ...merged,id:req.params.id,substationId:merged.substationId ? num(merged.substationId) : null,
      usefulLifeYears:num(merged.usefulLifeYears,30),conditionScore:num(merged.conditionScore,30),criticality:num(merged.criticality,50),loadLevel:num(merged.loadLevel,50),redundancy:num(merged.redundancy,50),failureCount:num(merged.failureCount,0)
    });
    res.json(withRisk(db.prepare("SELECT * FROM assets WHERE id=?").get(req.params.id)));
  } catch { res.status(400).json({error:"Could not update asset. Check the asset code is unique."}); }
});

router.delete("/assets/:id", (req,res) => {
  const result = db.prepare("DELETE FROM assets WHERE id=?").run(req.params.id);
  if (!result.changes) return res.status(404).json({error:"Asset not found"});
  res.json({success:true});
});

router.get("/assets/:id/maintenance", (req,res) => {
  if (!db.prepare("SELECT id FROM assets WHERE id=?").get(req.params.id)) return res.status(404).json({error:"Asset not found"});
  res.json(getMaintenance(req.params.id));
});

router.post("/assets/:id/maintenance", (req, res) => {
  const asset = db.prepare(
    "SELECT id FROM assets WHERE id=?"
  ).get(req.params.id);

  if (!asset) {
    return res.status(404).json({ error: "Asset not found" });
  }

  const b = req.body || {};

  if (!b.maintenanceDate || !b.maintenanceType || !b.description) {
    return res.status(400).json({
      error: "Date, type and description are required"
    });
  }

  try {
    const saveRecord = db.transaction(() => {
      const result = db.prepare(`
        INSERT INTO maintenance_records
        (assetId, maintenanceDate, maintenanceType,
         description, cost, nextDueDate, technician)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        req.params.id,
        b.maintenanceDate,
        b.maintenanceType,
        b.description,
        num(b.cost),
        b.nextDueDate || null,
        b.technician || ""
      );

      const latest = db.prepare(`
        SELECT nextDueDate
        FROM maintenance_records
        WHERE assetId=?
        ORDER BY maintenanceDate DESC, id DESC
        LIMIT 1
      `).get(req.params.id);

      if (latest?.nextDueDate) {
        db.prepare(`
          UPDATE assets
          SET nextMaintenanceDate=?
          WHERE id=?
        `).run(latest.nextDueDate, req.params.id);
      }

      return db.prepare(
        "SELECT * FROM maintenance_records WHERE id=?"
      ).get(result.lastInsertRowid);
    });

    const record = saveRecord();
    res.status(201).json(record);

  } catch (error) {
    console.error("Maintenance save error:", error);
    res.status(500).json({
      error: "Could not save maintenance record"
    });
  }
});

router.get("/priorities", (_req,res) => {
  const assets = db.prepare("SELECT a.*, s.name AS substationName FROM assets a LEFT JOIN substations s ON s.id=a.substationId").all().map(withRisk);
  res.json(assets.sort((a,b)=>b.riskScore-a.riskScore));
});

router.get("/substations", (_req,res) => res.json(db.prepare("SELECT * FROM substations ORDER BY name").all()));

export default router;
