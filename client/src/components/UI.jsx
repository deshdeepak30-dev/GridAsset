import { Link } from "react-router-dom";
export function PageTitle({eyebrow,title,description,action}){return <div className="page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action&&<div>{action}</div>}</div>}
export function Badge({value}){const cls=String(value||"").toLowerCase().replaceAll(" ","-");return <span className={`badge ${cls}`}>{value}</span>}
export function Loading(){return <div className="loading"><span className="spinner"/>Loading GridAsset data...</div>}
export function ErrorMessage({message}){return <div className="error-box">{message||"Something went wrong. Check that the API server is running."}</div>}
export function Empty({title="No records found",text="Try changing your filters or add a new record."}){return <div className="empty"><div>—</div><b>{title}</b><p>{text}</p></div>}
export function AssetLink({asset}){return <Link className="asset-link" to={`/assets/${asset.id}`}>{asset.assetCode}</Link>}
