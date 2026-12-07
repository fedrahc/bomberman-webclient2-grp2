const statusMessage = document.getElementById('score-status');
const ranking = document.getElementById('ranking');
const rows = document.getElementById('ranking-body');
const retry = document.getElementById('retry');

async function loadScores() {
  retry.classList.add('hidden');
  ranking.classList.add('hidden');
  statusMessage.textContent = 'Chargement des scores…';
  try {
    const response = await fetch('/api/scores', { cache: 'no-store' });
    if (!response.ok) throw new Error('Lecture impossible');
    const scores = await response.json();
    rows.replaceChildren();
    for (const { pseudo, victoires } of scores) {
      const row = rows.insertRow();
      row.insertCell().textContent = pseudo;
      row.insertCell().textContent = victoires;
    }
    statusMessage.textContent = scores.length ? '' : 'Aucune victoire enregistrée pour le moment.';
    ranking.classList.toggle('hidden', scores.length === 0);
  } catch {
    statusMessage.textContent = 'Le classement est temporairement indisponible.';
    retry.classList.remove('hidden');
  }
}

retry.addEventListener('click', loadScores);
loadScores();
