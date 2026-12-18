/**
 * ============================================================
 * Painel de Medicacao - Servidor HTTP
 * ============================================================
 * Isto e um "Hello World": so a rota de saude e o servidor
 * estatico. As quatro rotas da atividade (listar, criar, obter
 * um, remover) ainda nao existem — sao o que voce vai construir.
 */
import express from "express";
import { db } from "./database";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

const SELECT_COLUMNS = `SELECT id, patient_name, medication_name, dosage,
  route, scheduled_at, notes FROM medication_orders`;

const VALID_ROUTES = ["Oral", "Intravenosa", "Intramuscular"];

function toMedicationJson(row: any) {
  return {
    id: row.id,
    patientName: row.patient_name,
    medicationName: row.medication_name,
    dosage: row.dosage,
    route: row.route,
    scheduledAt: row.scheduled_at,
    notes: row.notes,
  };
}

function isBlank(value: unknown): boolean {
  return typeof value !== "string" || value.trim() === "";
}

function validateMedicationInput(body: any): string | null {
  if (!body || typeof body !== "object") return "Corpo da requisição ausente.";
  if (isBlank(body.patientName)) return "Paciente é obrigatório.";
  if (isBlank(body.medicationName)) return "Medicamento é obrigatório.";
  if (isBlank(body.dosage)) return "Dosagem é obrigatória.";
  if (!VALID_ROUTES.includes(body.route)) {
    return "Via deve ser Oral, Intravenosa ou Intramuscular.";
  }
  if (isBlank(body.scheduledAt) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(body.scheduledAt)) {
    return "Horário é obrigatório (AAAA-MM-DDTHH:MM).";
  }
  return null;
}

// PASSO 1 — GET /api/medications
app.get("/api/medications", (_request, response) => {
  const rows = db.prepare(`${SELECT_COLUMNS} ORDER BY scheduled_at ASC`).all();
  response.status(200).json(rows.map(toMedicationJson));
});

// PASSO 3 — POST /api/medications
app.post("/api/medications", (request, response) => {
  const problem = validateMedicationInput(request.body);
  if (problem) {
    response.status(400).json({ error: problem });
    return;
  }
  const { patientName, medicationName, dosage, route, scheduledAt, notes } = request.body;
  const result = db
    .prepare(
      `INSERT INTO medication_orders
       (patient_name, medication_name, dosage, route, scheduled_at, notes)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      patientName.trim(),
      medicationName.trim(),
      dosage.trim(),
      route,
      scheduledAt,
      isBlank(notes) ? null : notes.trim()
    );
  const created = db
    .prepare(`${SELECT_COLUMNS} WHERE id = ?`)
    .get(result.lastInsertRowid);
  response.status(201).json(toMedicationJson(created));
});

// PASSO 4 — GET /api/medications/:id
app.get("/api/medications/:id", (request, response) => {
  const row = db.prepare(`${SELECT_COLUMNS} WHERE id = ?`).get(request.params.id);
  if (!row) {
    response.status(404).json({ error: "Prescrição não encontrada." });
    return;
  }
  response.status(200).json(toMedicationJson(row));
});

// PASSO 5 — DELETE /api/medications/:id
app.delete("/api/medications/:id", (request, response) => {
  const existing = db
    .prepare("SELECT id FROM medication_orders WHERE id = ?")
    .get(request.params.id);
  if (!existing) {
    response.status(404).json({ error: "Prescrição não encontrada." });
    return;
  }
  db.prepare("DELETE FROM medication_orders WHERE id = ?").run(request.params.id);
  response.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Painel de Medicacao no ar em http://localhost:${PORT}`);
});