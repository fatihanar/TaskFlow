import { createApp } from "./app.js";
const port=Number(process.env.PORT||3001);
const server=createApp().listen(port,"127.0.0.1",()=>console.log("TaskFlow: http://127.0.0.1:"+port));
server.on("error",err=>{console.error("Sunucu başlatılamadı:",err.message);process.exitCode=1;});
