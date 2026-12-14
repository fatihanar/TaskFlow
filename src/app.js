import express from "express";
import { logger } from "./middleware/logger.js";
import { createStore } from "./services/taskStore.js";
import { taskRoutes } from "./routes/tasks.js";
import { reportRoutes } from "./routes/reports.js";

export function createApp({file}={}) {
  const app=express(), store=createStore(file);
  app.disable("x-powered-by");
  app.use(logger);
  app.use(express.json({limit:"64kb"}));
  app.get("/",(_req,res)=>res.json({name:"TaskFlow API",version:"1.0.0",endpoints:{tasks:"/tasks",reports:"/reports/summary",health:"/health"}}));
  app.get("/health",(_req,res)=>res.json({status:"ok"}));
  app.use("/tasks",taskRoutes(store));
  app.use("/reports",reportRoutes(store));
  app.use((_req,res)=>res.status(404).json({error:"Endpoint bulunamadı."}));
  app.use((err,_req,res,_next)=>{
    if(err.type==="entity.parse.failed") return res.status(400).json({error:"Geçersiz JSON."});
    if(err.type==="entity.too.large") return res.status(413).json({error:"İstek boyutu çok büyük."});
    console.error(err.message);
    res.status(500).json({error:"Sunucu hatası."});
  });
  return app;
}
