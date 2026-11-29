import { useEffect,useState } from "react";
import { Link } from "react-router-dom";
import { Activity, AlertTriangle, Boxes, CalendarClock, ArrowUpRight, ChevronRight } from "lucide-react";
import { BarChart,Bar,XAxis,YAxis,CartesianGrid,Tooltip,ResponsiveContainer,PieChart,Pie,Cell } from "recharts";
import api from "../api";
import { PageTitle,Badge,Loading,ErrorMessage,AssetLink } from "../components/UI";
const COLORS=["#e05252","#e89a3c","#e5bd4e","#35a77a"];
export default function Dashboard(){
 const [data,setData]=useState(null),[error,setError]=useState("");
 useEffect(()=>{api.get("/dashboard").then(r=>setData(r.data)).catch(e=>setError(e.response?.data?.error||"Unable to load dashboard"));},[]);
 if(error)return <ErrorMessage message={error}/>; if(!data)return <Loading/>;
 const {counts}=data;
 const cards=[
  {label:"Total assets",value:counts.total,sub:"Across monitored substations",icon:Boxes,tone:"blue"},
  {label:"Critical risk",value:counts.critical,sub:"Require urgent engineering review",icon:AlertTriangle,tone:"red"},
  {label:"High risk",value:counts.high,sub:"Plan preventive intervention",icon:Activity,tone:"amber"},
  {label:"Maintenance due",value:data.dueMaintenance,sub:"Due within the next 30 days",icon:CalendarClock,tone:"green"}
 ];
 return <><PageTitle eyebrow="OVERVIEW" title="Asset intelligence" description="A live view of equipment health, portfolio risk and maintenance priorities." action={<span className="updated-label"><span className="live-dot"/> Sample portfolio</span>}/>
 <div className="stat-grid">{cards.map(c=><div className="stat-card" key={c.label}><div className={`stat-icon ${c.tone}`}><c.icon size={19}/></div><div className="stat-label">{c.label}</div><div className="stat-value">{c.value}</div><div className="stat-sub">{c.sub}</div></div>)}</div>
 <div className="chart-grid"><section className="panel"><div className="panel-head"><div><h3>Risk distribution</h3><p>Assets grouped by calculated risk priority</p></div><Link to="/priorities" className="text-link">View planner <ChevronRight size={15}/></Link></div><div className="chart-body"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.riskDistribution} margin={{top:8,right:10,left:-20,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f4"/><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill:"#7d8795",fontSize:12}}/><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fill:"#7d8795",fontSize:12}}/><Tooltip/><Bar dataKey="value" radius={[6,6,0,0]}>{data.riskDistribution.map((e,i)=><Cell key={e.name} fill={COLORS[i]}/>)}</Bar></BarChart></ResponsiveContainer></div></section>
 <section className="panel"><div className="panel-head"><div><h3>Asset composition</h3><p>Inventory by equipment category</p></div></div><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data.typeBreakdown} dataKey="value" nameKey="name" innerRadius={58} outerRadius={85} paddingAngle={3}>{data.typeBreakdown.map((e,i)=><Cell key={e.name} fill={["#4169a8","#55a9a1","#e5a34b","#8a78bd","#a2aab6"][i%5]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="legend">{data.typeBreakdown.map((e,i)=><div key={e.name}><span style={{background:["#4169a8","#55a9a1","#e5a34b","#8a78bd","#a2aab6"][i%5]}}/>{e.name}<b>{e.value}</b></div>)}</div></div></section></div>
 <section className="panel table-panel"><div className="panel-head"><div><h3>Highest-risk assets</h3><p>Assets with the highest calculated risk index</p></div><Link to="/priorities" className="text-link">Full priority list <ArrowUpRight size={15}/></Link></div><div className="table-scroll"><table><thead><tr><th>ASSET</th><th>SUBSTATION</th><th>TYPE</th><th>RISK SCORE</th><th>PRIORITY</th><th>AGE</th></tr></thead><tbody>{data.topRisks.map(a=><tr key={a.id}><td><div className="asset-cell"><span className="asset-symbol">⚡</span><div><AssetLink asset={a}/><small>{a.name}</small></div></div></td><td>{a.substationName}</td><td>{a.assetType}</td><td><b>{a.riskScore}</b><div className="mini-track"><span style={{width:`${a.riskScore}%`}}/></div></td><td><Badge value={a.priority}/></td><td>{a.ageYears} yrs</td></tr>)}</tbody></table></div></section>
 <div className="disclaimer"><AlertTriangle size={16}/> Risk scores are illustrative planning indicators based on synthetic data and configurable prototype assumptions. They are not certified failure probabilities.</div>
 </>
}
