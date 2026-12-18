/**
 * ============================================================
 * CAMADA DE COMUNICAÇÃO
 * ------------------------------------------------------------
 * Único arquivo autorizado a chamar `fetch`. Mesmo padrão do
 * Mini-Prontuário (Semana 01).
 * ============================================================
 */

const MEDICATIONS_URL = "/api/medications";

// PASSO 2 — listar
export async function listMedications() {
  const response = await fetch(MEDICATIONS_URL);
  if (!response.ok) {
    throw new Error(`Não foi possível carregar (HTTP ${response.status})`);
  }
  return response.json();
}

// PASSO 3 — criar
export async function createMedication(medication) {
  const response = await fetch(MEDICATIONS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(medication),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Não foi possível cadastrar (HTTP ${response.status})`);
  }
  return response.json();
}

// PASSO 4 — obter um
export async function getMedication(id) {
  const response = await fetch(`${MEDICATIONS_URL}/${id}`);
  if (response.status === 404) {
    throw new Error("Prescrição não encontrada.");
  }
  if (!response.ok) {
    throw new Error(`Não foi possível carregar o detalhe (HTTP ${response.status})`);
  }
  return response.json();
}

// PASSO 5 — remover (204: sem corpo, não chama .json())
export async function removeMedication(id) {
  const response = await fetch(`${MEDICATIONS_URL}/${id}`, { method: "DELETE" });
  if (response.status === 404) {
    throw new Error("Prescrição não encontrada.");
  }
  if (response.status !== 204) {
    throw new Error(`Não foi possível suspender (HTTP ${response.status})`);
  }
}