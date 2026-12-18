/**
 * ============================================================
 * RENDERIZAÇÃO
 * ------------------------------------------------------------
 * Desenha o estado na tela. Não decide nada. Mesmo padrão do
 * Mini-Prontuário.
 * ============================================================
 */

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatDateTime(isoDateTime) {
  const [datePart, timePart] = isoDateTime.split("T");
  const [year, month, day] = datePart.split("-");
  return `${day}/${month}/${year} às ${timePart}`;
}

function medicationCardTemplate(med) {
  return `
    <li class="medication-card" data-medication-id="${med.id}" role="button" tabindex="0">
      <h2 class="medication-card__name">${escapeHtml(med.medicationName)} — ${escapeHtml(med.dosage)}</h2>
      <p class="medication-card__meta">${escapeHtml(med.patientName)}</p>
      <p class="medication-card__meta">${escapeHtml(med.route)} · ${formatDateTime(med.scheduledAt)}</p>
    </li>
  `;
}

function emptyStateTemplate() {
  return `
    <li>
      <div class="empty-state">
        <p class="empty-state__title">Nada por aqui</p>
        <p class="m-0">Nenhuma prescrição cadastrada ainda.</p>
      </div>
    </li>
  `;
}

// PASSO 2
export function renderMedicationList(medications, container) {
  if (medications.length === 0) {
    container.innerHTML = emptyStateTemplate();
    return;
  }
  container.innerHTML = medications.map(medicationCardTemplate).join("");
}

export function renderCounter(count, container) {
  container.textContent = `${count} prescrição(ões) no painel`;
}

export function renderLoading(container) {
  container.innerHTML = `<li><div class="empty-state"><p class="empty-state__title">Carregando…</p></div></li>`;
}

export function renderError(message, container) {
  container.innerHTML = `<li><div class="empty-state"><p class="empty-state__title">Algo deu errado</p><p class="m-0">${escapeHtml(message)}</p></div></li>`;
}

// PASSO 4
export function renderDetail(state, container) {
  if (state.selectedId === null) {
    container.hidden = true;
    container.innerHTML = "";
    return;
  }
  container.hidden = false;

  if (state.detailErrorMessage) {
    container.innerHTML = `
      <p class="empty-state__title">Algo deu errado</p>
      <p>${escapeHtml(state.detailErrorMessage)}</p>
      <button id="close-button" class="btn btn-outline-secondary" type="button">Fechar</button>
    `;
    return;
  }

  const med = state.selectedMedication;
  if (!med) {
    container.innerHTML = "<p>Carregando…</p>";
    return;
  }

  container.innerHTML = `
    <h2>${escapeHtml(med.medicationName)} — ${escapeHtml(med.dosage)}</h2>
    <p><strong>Paciente:</strong> ${escapeHtml(med.patientName)}</p>
    <p><strong>Via:</strong> ${escapeHtml(med.route)}</p>
    <p><strong>Horário:</strong> ${formatDateTime(med.scheduledAt)}</p>
    ${med.notes ? `<p><strong>Observações:</strong> ${escapeHtml(med.notes)}</p>` : ""}
    <button id="remove-button" class="btn btn-danger" type="button">Suspender</button>
    <button id="close-button" class="btn btn-outline-secondary" type="button">Fechar</button>
  `;
}