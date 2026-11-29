import { useEffect,useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock,ClipboardCheck } from "lucide-react";
import api from "../api";
import { PageTitle,Badge,Loading,ErrorMessage,Empty } from "../components/UI";
export default function Maintenance(){
 const [assets,setAssets]=useState(null),[error,setError]=useState("");
 useEffect(()=>{api.get("/assets").then(r=>setAssets(r.data)).catch(e=>setError(e.response?.data?.error||"Unable to load maintenance view"))},[]);
 if(error)return <ErrorMessage message={error}/>;if(!assets)return <Loading/>;
 const records=assets.map(a=>({ ...a, due:a.nextMaintenanceDate })).filter(a=>a.due).sort((a,b)=>a.due.localeCompare(b.due));
 const today=new Date().toISOString().slice(0,10);
 const overdue=records.filter(a=>a.due<today),upcoming=records.filter(a=>a.due>=today);
 return <><PageTitle eyebrow="MAINTENANCE OPERATIONS" title="Maintenance planner" description="Review upcoming asset maintenance dates and focus attention on overdue equipment."/>
 <div className="stat-grid two"><div className="stat-card"><div className="stat-icon red"><CalendarClock size={19}/></div><div className="stat-label">Overdue maintenance</div><div className="stat-value">{overdue.length}</div><div className="stat-sub">Based on next maintenance dates</div></div><div className="stat-card"><div className="stat-icon green"><ClipboardCheck size={19}/></div><div className="stat-label">Upcoming maintenance</div><div className="stat-value">{upcoming.length}</div><div className="stat-sub">Scheduled dates today or later</div></div></div>
 <section className="panel table-panel"><div className="panel-head"><div><h3>Maintenance schedule</h3><p>Next planned maintenance date by asset</p></div></div>{records.length===0?<Empty/>:<div className="table-scroll"><table><thead><tr><th>ASSET</th><th>SUBSTATION</th><th>NEXT DUE</th><th>RISK</th><th>STATUS</th><th>DETAIL</th></tr></thead><tbody>{records.map(a=><tr key={a.id}><td><div className="asset-cell"><div><b>{a.assetCode}</b><small>{a.name}</small></div></div></td><td>{a.substationName}</td><td>{a.due}</td><td>{a.riskScore}</td><td><Badge value={a.due<today?"Overdue":a.due===today?"Due today":"Scheduled"}/></td><td><Link className="text-link" to={`/assets/${a.id}`}>View asset →</Link></td></tr>)}</tbody></table></div>}</section>
 <div className="disclaimer">Maintenance dates are seeded examples. Add actual maintenance records from an asset detail page; this schedule uses each asset's next maintenance date.</div>
 </>
}
