export const priorities = ["low", "medium", "high"];
export const statuses = ["pending", "in_progress", "completed"];
const limits = { title: 120, description: 2000, assignee: 100, project: 100 };

// Oluşturma ve PUT için aynı kurallar uygulanır.
export function validateTask(req, res, next) {
  const b = req.body;
  if (!b || typeof b !== "object" || Array.isArray(b))
    return res.status(400).json({ error: "JSON nesnesi gönderin." });
  const errors = {};
  const data = {};
  for (const [field, max] of Object.entries(limits)) {
    const value = b[field] ?? (field === "project" ? "Genel" : undefined);
    if (typeof value !== "string" || !value.trim() || value.trim().length > max)
      errors[field] = `Boş olamaz; en fazla ${max} karakter.`;
    else data[field] = value.trim();
  }
  data.priority = b.priority;
  data.status = b.status ?? "pending";
  if (!priorities.includes(data.priority)) errors.priority = "low, medium veya high olmalı.";
  if (!statuses.includes(data.status)) errors.status = "pending, in_progress veya completed olmalı.";
  if (Object.keys(errors).length) return res.status(400).json({error:"Geçersiz görev bilgileri.",details:errors});
  req.taskData = data;
  next();
}
