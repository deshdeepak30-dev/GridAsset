import { useEffect, useState } from "react";
import { NavLink, Routes, Route, useLocation } from "react-router-dom";
import { LayoutDashboard, Boxes, ClipboardList, Wrench, Zap, Menu, X, Activity } from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Assets from "./pages/Assets";
import Priorities from "./pages/Priorities";
import AssetDetail from "./pages/AssetDetail";
import Maintenance from "./pages/Maintenance";

const nav = [
  {to:"/",label:"Dashboard",icon:LayoutDashboard},
  {to:"/assets",label:"Asset inventory",icon:Boxes},
  {to:"/priorities",label:"Priority planner",icon:ClipboardList},
  {to:"/maintenance",label:"Maintenance",icon:Wrench}
];
export default function App(){
  const [mobileOpen,setMobileOpen]=useState(false);
  const location=useLocation();
  useEffect(()=>setMobileOpen(false),[location]);
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?"open":""}`}>
      <div className="brand"><div className="brand-mark"><Zap size={20}/></div><div><b>GridAsset</b><small>UTILITY INTELLIGENCE</small></div><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X size={18}/></button></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(n=><NavLink key={n.to} to={n.to} end={n.to==="/"} className={({isActive})=>`nav-link ${isActive?"active":""}`}><n.icon size={18}/>{n.label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="system-status"><span className="pulse"></span><div><b>System operational</b><small>Local demo environment</small></div></div><small className="version">GRIDASSET · MVP 1.0</small></div>
    </aside>
    {mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)} />}
    <main className="main-area"><header className="topbar"><button className="menu-button" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="breadcrumb">Utility operations <span>/</span> <b>{nav.find(n=>n.to===location.pathname)?.label || "Asset details"}</b></div><div className="topbar-right"><span className="live-dot"></span><span>Demo workspace</span><div className="avatar">GA</div></div></header>
      <div className="page-wrap"><Routes><Route path="/" element={<Dashboard/>}/><Route path="/assets" element={<Assets/>}/><Route path="/assets/:id" element={<AssetDetail/>}/><Route path="/priorities" element={<Priorities/>}/><Route path="/maintenance" element={<Maintenance/>}/></Routes></div>
    </main>
  </div>
}
