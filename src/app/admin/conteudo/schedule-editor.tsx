"use client";
import {useState} from "react";
import type {EditableContent} from "@/lib/site-content";
type Group=EditableContent["schedule"][number];
export function ScheduleEditor({initial}:{initial:Group[]}){
 const [groups,setGroups]=useState(initial.map(g=>({...g,lines:g.sessions.map(s=>s.time+" | "+s.activity).join("\n")})));
 const change=(i:number,value:Partial<(typeof groups)[number]>)=>setGroups(prev=>prev.map((g,j)=>i===j?{...g,...value}:g));
 const payload=groups.map(g=>({day:g.day,title:g.title,detail:g.detail,beginner:!!g.beginner,sessions:g.lines.split("\n").filter(l=>l.trim()).map(l=>{const [time,...rest]=l.split("|");return {time:time.trim(),activity:rest.join("|").trim()};})}));
 return <fieldset className="grid gap-4"><legend className="display text-3xl mb-4">Agenda semanal</legend>
 <input type="hidden" name="schedule" value={JSON.stringify(payload)}/>
 {groups.map((g,i)=><div className="admin-form" key={i}>
  <label>Dia<input value={g.day} onChange={e=>change(i,{day:e.target.value})} required/></label>
  <label>Título<input value={g.title} onChange={e=>change(i,{title:e.target.value})} required/></label>
  <label>Horários (um por linha: horário | atividade)<textarea rows={4} value={g.lines} onChange={e=>change(i,{lines:e.target.value})} required/></label>
  <label>Observações<input value={g.detail||""} onChange={e=>change(i,{detail:e.target.value})}/></label>
  <label className="flex! items-center gap-3!"><input className="w-auto!" type="checkbox" checked={!!g.beginner} onChange={e=>change(i,{beginner:e.target.checked})}/> Destaque para iniciantes</label>
  <button type="button" className="text-link" onClick={()=>setGroups(prev=>prev.filter((_,j)=>i!==j))}>Remover grupo</button>
 </div>)}
 <button type="button" className="text-link justify-self-start" disabled={groups.length>=20} onClick={()=>setGroups(prev=>[...prev,{day:"",title:"",sessions:[],lines:"",beginner:false}])}>Adicionar horário de prática</button>
 </fieldset>;
}
