import { Router } from "express";
import { validateTask, priorities, statuses } from "../middleware/validateTask.js";
const lower = value => String(value).toLocaleLowerCase("tr-TR");
const missing = res => res.status(404).json({error:"Görev bulunamadı."});

export function taskRoutes(store) {
  const router = Router();
  // Filtreleme ve sayfalama isteğe bağlıdır; yalın GET /tasks tüm görevleri verir.
  router.get("/", (req,res)=>{
    const {status,priority,assignee,project,keyword,sort,page,limit}=req.query;
    if (Object.values(req.query).some(v=>typeof v!=="string"))
      return res.status(400).json({error:"Sorgu parametreleri tek değer olmalı."});
    if ((status&&!statuses.includes(status))||(priority&&!priorities.includes(priority))||(sort&&!["createdAt","priority","title"].includes(sort)))
      return res.status(400).json({error:"Geçersiz filtre veya sıralama."});
    let items=store.all().filter(t=>(!status||t.status===status)&&(!priority||t.priority===priority)&&(!assignee||lower(t.assignee)===lower(assignee))&&(!project||lower(t.project)===lower(project))&&(!keyword||lower(t.title+" "+t.description).includes(lower(keyword))));
    if(sort==="createdAt") items.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
    if(sort==="priority") items.sort((a,b)=>priorities.indexOf(b.priority)-priorities.indexOf(a.priority));
    if(sort==="title") items.sort((a,b)=>a.title.localeCompare(b.title,"tr"));
    if(page!==undefined||limit!==undefined){
      const p=Number(page??1), l=Number(limit??10);
      if(!Number.isSafeInteger(p)||p<1||!Number.isSafeInteger(l)||l<1||l>100)
        return res.status(400).json({error:"page pozitif tam sayı, limit 1–100 olmalı."});
      return res.json({data:items.slice((p-1)*l,p*l),pagination:{page:p,limit:l,total:items.length,totalPages:Math.ceil(items.length/l)}});
    }
    res.json(items);
  });
  // Özel rotalar, dinamik :id rotasından önce tanımlanır.
  router.get("/search",(req,res)=>{
    const q=req.query.keyword;
    if(typeof q!=="string"||!q.trim()) return res.status(400).json({error:"keyword gerekli."});
    res.json(store.all().filter(t=>lower(t.title+" "+t.description).includes(lower(q.trim()))));
  });
  router.get("/assignee/:name",(req,res)=>res.json(store.all().filter(t=>lower(t.assignee)===lower(req.params.name))));
  router.get("/:id",(req,res)=>{const task=store.find(req.params.id);return task?res.json(task):missing(res);});
  router.post("/",validateTask,(req,res)=>{
    const task=store.add(req.taskData);
    res.location("/tasks/"+task.id).status(201).json(task);
  });
  router.put("/:id",validateTask,(req,res)=>{const task=store.update(req.params.id,req.taskData);return task?res.json(task):missing(res);});
  router.delete("/:id",(req,res)=>store.remove(req.params.id)?res.status(204).end():missing(res));
  return router;
}
