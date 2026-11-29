import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "../data");
fs.mkdirSync(dataDir, { recursive: true });
const dbFile = process.env.DB_FILE ? path.resolve(process.cwd(), process.env.DB_FILE) : path.join(dataDir, "gridasset.db");
export const db = new Database(dbFile);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS substations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  voltageLevel TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS assets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assetCode TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  assetType TEXT NOT NULL,
  manufacturer TEXT DEFAULT '',
  installationDate TEXT NOT NULL,
  usefulLifeYears INTEGER NOT NULL DEFAULT 30,
  conditionScore REAL NOT NULL DEFAULT 30,
  criticality REAL NOT NULL DEFAULT 50,
  loadLevel REAL NOT NULL DEFAULT 50,
  redundancy REAL NOT NULL DEFAULT 50,
  failureCount INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Active',
  substationId INTEGER,
  notes TEXT DEFAULT '',
  nextMaintenanceDate TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(substationId) REFERENCES substations(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS maintenance_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assetId INTEGER NOT NULL,
  maintenanceDate TEXT NOT NULL,
  maintenanceType TEXT NOT NULL,
  description TEXT NOT NULL,
  cost REAL DEFAULT 0,
  nextDueDate TEXT,
  technician TEXT DEFAULT '',
  FOREIGN KEY(assetId) REFERENCES assets(id) ON DELETE CASCADE
);
`);

const count = db.prepare("SELECT COUNT(*) AS n FROM assets").get().n;
if (count === 0) {
  const insertSub = db.prepare("INSERT INTO substations (name, location, voltageLevel) VALUES (?, ?, ?)");
  const s1 = insertSub.run("Pantnagar Central Substation", "Pantnagar, Uttarakhand", "132 kV").lastInsertRowid;
  const s2 = insertSub.run("Rudrapur Industrial Substation", "Rudrapur, Uttarakhand", "220 kV").lastInsertRowid;
  const s3 = insertSub.run("Haldwani North Substation", "Haldwani, Uttarakhand", "132 kV").lastInsertRowid;

  const insertAsset = db.prepare(`INSERT INTO assets
    (assetCode,name,assetType,manufacturer,installationDate,usefulLifeYears,conditionScore,criticality,loadLevel,redundancy,failureCount,status,substationId,notes,nextMaintenanceDate)
    VALUES (@assetCode,@name,@assetType,@manufacturer,@installationDate,@usefulLifeYears,@conditionScore,@criticality,@loadLevel,@redundancy,@failureCount,@status,@substationId,@notes,@nextMaintenanceDate)`);
  const sample = [
    ["TR-001","Main Power Transformer 1","Transformer","Siemens","2001-04-15",30,91,95,92,85,3,"Active",s1,"Oil seepage reported during last inspection.","2026-10-15"],
    ["CB-014","Incoming Circuit Breaker","Circuit Breaker","ABB","2012-08-20",25,68,85,78,70,2,"Active",s1,"Operating mechanism requires closer inspection.","2026-12-10"],
    ["TR-008","Distribution Transformer 8","Transformer","Hitachi Energy","2018-02-11",30,24,55,60,35,0,"Active",s2,"Stable operating history.","2027-03-20"],
    ["SW-021","Busbar Switchgear 21","Switchgear","Schneider Electric","2008-06-05",25,55,80,75,65,1,"Active",s2,"Thermal scan recommended.","2026-11-10"],
    ["TR-011","Auxiliary Transformer","Transformer","CG Power","2022-01-18",30,15,45,40,20,0,"Active",s3,"Recently commissioned.","2027-06-15"],
    ["CB-033","Feeder Breaker 33","Circuit Breaker","Siemens","2005-09-09",25,79,88,82,90,3,"Active",s3,"Repeated trip events recorded.","2026-09-01"],
    ["TR-016","Industrial Feeder Transformer","Transformer","BHEL","2010-12-12",30,47,72,88,75,1,"Active",s2,"High loading during peak demand.","2026-12-22"],
    ["SW-006","Sectionalizer Switchgear","Switchgear","ABB","2016-03-22",25,32,60,52,40,0,"Active",s1,"No major defects observed.","2027-02-01"],
    ["TR-019","Backup Transformer","Transformer","CG Power","1999-07-30",30,62,50,30,10,2,"Active",s3,"Backup capacity is limited.","2026-10-01"],
    ["CB-041","Plant Feeder Breaker","Circuit Breaker","Schneider Electric","2020-05-14",25,18,65,70,55,0,"Active",s2,"Routine condition.","2027-04-10"],
    ["TR-022","Rural Distribution Transformer","Transformer","BHEL","2014-11-01",30,39,40,45,30,1,"Active",s3,"Routine maintenance due next quarter.","2027-01-15"],
    ["SW-031","Coupler Switchgear","Switchgear","Siemens","2003-02-17",25,84,92,85,80,4,"Active",s1,"Visible corrosion noted; inspect promptly.","2026-08-20"]
  ];
  const insertMany = db.transaction(rows => rows.forEach(r => insertAsset.run({
    assetCode:r[0],name:r[1],assetType:r[2],manufacturer:r[3],installationDate:r[4],usefulLifeYears:r[5],conditionScore:r[6],criticality:r[7],loadLevel:r[8],redundancy:r[9],failureCount:r[10],status:r[11],substationId:r[12],notes:r[13],nextMaintenanceDate:r[14]
  })));
  insertMany(sample);

  const ids = db.prepare("SELECT id, assetCode FROM assets").all();
  const maint = db.prepare(`INSERT INTO maintenance_records (assetId,maintenanceDate,maintenanceType,description,cost,nextDueDate,technician) VALUES (?,?,?,?,?,?,?)`);
  const byCode = Object.fromEntries(ids.map(x => [x.assetCode,x.id]));
  maint.run(byCode["TR-001"],"2025-10-12","Oil inspection","Oil sample collected; elevated moisture noted.",18500,"2026-10-15","A. Rawat");
  maint.run(byCode["TR-001"],"2024-04-08","Preventive maintenance","Cooling fan and gasket inspection.",9200,"2025-10-12","S. Joshi");
  maint.run(byCode["CB-014"],"2025-12-01","Mechanism service","Lubricated operating mechanism.",6500,"2026-12-10","P. Negi");
  maint.run(byCode["CB-033"],"2025-08-18","Corrective repair","Investigated intermittent trip indication.",12000,"2026-09-01","A. Rawat");
  maint.run(byCode["TR-016"],"2026-01-10","Thermal inspection","Thermal scan completed under normal load.",4000,"2026-12-22","S. Joshi");
}
