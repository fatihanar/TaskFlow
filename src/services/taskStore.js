import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
const seedPath = fileURLToPath(new URL("../../data/seed.json", import.meta.url));
export const defaultFile = fileURLToPath(new URL("../../data/tasks.json", import.meta.url));

// Küçük eğitim projesinde tek sunucu işlemi ve kalıcı JSON dosyası kullanılır.
export function createStore(file = defaultFile) {
  fs.mkdirSync(path.dirname(file), {recursive:true});
  if (!fs.existsSync(file)) fs.copyFileSync(seedPath, file, fs.constants.COPYFILE_EXCL);
  const read = () => {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!Array.isArray(data)) throw new Error("Görev dosyası geçersiz.");
    return data;
  };
  // Geçici dosya + yeniden adlandırma: yarım JSON yazılmasını önler.
  function write(items) {
    const temp = file + "." + randomUUID() + ".tmp";
    try { fs.writeFileSync(temp, JSON.stringify(items, null, 2), "utf8"); fs.renameSync(temp, file); }
    finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
  }
  return {
    all: read,
    find(id) { return read().find(t=>t.id===id); },
    add(fields) {
      const now = new Date().toISOString();
      const task = {id:randomUUID(),...fields,createdAt:now,updatedAt:now};
      const items=read(); items.push(task); write(items); return task;
    },
    update(id, fields) {
      const items=read(), index=items.findIndex(t=>t.id===id);
      if(index===-1) return null;
      items[index]={...items[index],...fields,updatedAt:new Date().toISOString()};
      write(items); return items[index];
    },
    remove(id) {
      const items=read(), next=items.filter(t=>t.id!==id);
      if(next.length===items.length) return false;
      write(next); return true;
    }
  };
}
