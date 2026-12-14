import { Router } from "express";
export function reportRoutes(store) {
  const r=Router();
  r.get("/completed",(_req,res)=>res.json({completed:store.all().filter(t=>t.status==="completed").length}));
  r.get("/pending",(_req,res)=>res.json({pending:store.all().filter(t=>t.status==="pending").length}));
  r.get("/summary",(_req,res)=>{
    const tasks=store.all();
    const completed=tasks.filter(t=>t.status==="completed").length;
    res.json({total:tasks.length,completed,pending:tasks.filter(t=>t.status==="pending").length,in_progress:tasks.filter(t=>t.status==="in_progress").length,completionRate:tasks.length?Math.round(completed/tasks.length*100):0});
  });
  return r;
}
