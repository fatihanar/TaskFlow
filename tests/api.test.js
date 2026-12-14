import {test,before,after} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {createApp} from "../src/app.js";
let server,base,dir,id;
const payload={title:"API test görevi",description:"Geçici test kaydı",assignee:"Fatih",project:"TaskFlow",priority:"high",status:"pending"};
before(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),"taskflow-test-"));server=createApp({file:path.join(dir,"tasks.json")}).listen(0,"127.0.0.1");await new Promise(r=>server.once("listening",r));base="http://127.0.0.1:"+server.address().port;});
after(async()=>{await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true});});
async function req(method,url,body){const r=await fetch(base+url,{method,headers:body===undefined?{}:{"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,data:r.status===204?null:await r.json(),location:r.headers.get("location")};}
test("POST görev oluşturma (201)",async()=>{const r=await req("POST","/tasks",payload);assert.equal(r.status,201);id=r.data.id;assert.equal(r.location,"/tasks/"+id);assert.equal(r.data.title,payload.title);});
test("GET tüm görevler (200)",async()=>{const r=await req("GET","/tasks");assert.equal(r.status,200);assert.equal(r.data.length,4);assert.ok(r.data.some(t=>t.id===id));});
test("GET görev detayı (200)",async()=>{const r=await req("GET","/tasks/"+id);assert.equal(r.status,200);assert.equal(r.data.assignee,"Fatih");});
test("PUT görev güncelleme (200) ve dosyaya kayıt",async()=>{const r=await req("PUT","/tasks/"+id,{...payload,status:"completed"});assert.equal(r.status,200);assert.equal(r.data.status,"completed");assert.ok(JSON.parse(fs.readFileSync(path.join(dir,"tasks.json"),"utf8")).some(t=>t.id===id&&t.status==="completed"));});
test("Filtre, arama, sayfalama, rapor",async()=>{assert.equal((await req("GET","/tasks?status=completed")).data.length,2);assert.equal((await req("GET","/tasks/search?keyword=API%20test")).data.length,1);assert.equal((await req("GET","/tasks?page=1&limit=2")).data.data.length,2);assert.equal((await req("GET","/reports/summary")).data.total,4);});
test("DELETE görev silme (204)",async()=>{assert.equal((await req("DELETE","/tasks/"+id)).status,204);assert.equal((await req("GET","/tasks/"+id)).status,404);assert.equal((await req("DELETE","/tasks/"+id)).status,404);});
test("Geçersiz görev ve parametreler (400)",async()=>{assert.equal((await req("POST","/tasks",{title:" "})).status,400);assert.equal((await req("GET","/tasks?limit=0")).status,400);assert.equal((await req("GET","/tasks?status=unknown")).status,400);});
test("Hatalı JSON ve bilinmeyen rota",async()=>{const r=await fetch(base+"/tasks",{method:"POST",headers:{"Content-Type":"application/json"},body:"{"});assert.equal(r.status,400);assert.equal((await req("GET","/not-found")).status,404);});
