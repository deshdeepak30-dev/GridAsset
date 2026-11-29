import { useEffect,useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownWideNarrow,Info } from "lucide-react";
import api from "../api";
import { PageTitle,Badge,Loading,ErrorMessage,Empty } from "../components/UI";
export default function Priorities(){
 const [rows,setRows]=useState(null),[error,setError]=useState(""),[priority,setPriority]=useState("All");
 useEffect(()=>{api.get("/priorities").then(r=>setRows(r.data)).catch(e=>setError(e.response?.data?.error||"Unable to load priorities"))},[]);
 if(error)return <ErrorMessage message={error}/>;if(!rows)return <Loading/>;
 const filtered=rows.filter(a=>priority==="All"||a.priority===priority);
 return <><PageTitle eyebrow="DECISION SUPPORT" title="Priority planner" description="A transparent, risk-based ranking to help plan inspection, maintenance and replacement decisions." action={<span className="sort-label"><ArrowDownWideNarrow size={16}/> Highest risk first</span>}/>
 <div className="model-banner"><Info size={18}/><div><b>How ranking works</b><p>Risk index = Probability of Failure × Consequence of Failure ÷ 100. Each asset includes a breakdown of its contributing factors. Scores are prototype planning indicators, not calibrated failure probabilities.</p></div></div>
 <section className="panel"><div className="toolbar"><div><h3>Ranked asset recommendations</h3><p className="muted">Sorted by calculated risk score, descending</p></div><select className="select-filter" value={priority} onChange={e=>setPriority(e.target.value)}><option>All</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select></div>
 {filtered.length===0?<Empty/>:<div className="table-scroll"><table><thead><tr><th>RANK</th><th>ASSET</th><th>POF</th><th>COF</th><th>RISK INDEX</th><th>PRIORITY</th><th>RECOMMENDED ACTION</th></tr></thead><tbody>{filtered.map((a,i)=><tr key={a.id}><td><span className={`rank ${i===0?"first":""}`}>{rows.indexOf(a)+1}</span></td><td><div className="asset-cell"><div><Link className="asset-link" to={`/assets/${a.id}`}>{a.assetCode}</Link><small>{a.name}</small></div></div></td><td>{a.probabilityOfFailure}</td><td>{a.consequenceOfFailure}</td><td><div className="risk-number">{a.riskScore}<div className="risk-meter"><span style={{width:`${a.riskScore}%`}}/></div></div></td><td><Badge value={a.priority}/></td><td className="recommendation">{a.recommendation}</td></tr>)}</tbody></table></div>}</section>
 <div className="factor-grid">{["Condition deterioration · 40%","Age / useful life · 25%","Failure history · 20%","Maintenance overdue · 15%"].map(x=><div className="factor-chip" key={x}>{x}</div>)}</div>
 </>
}
