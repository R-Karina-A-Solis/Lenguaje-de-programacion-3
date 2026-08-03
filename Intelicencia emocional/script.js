/* ==========================================
   BRÚJULA EMOCIONAL — lógica (localStorage)
   ========================================== */

const STORAGE_KEY = 'ei_entries';

const PILLARS = {
  autoconocimiento:   { label: 'Autoconocimiento',    icon: '🧠', color: '#4ecdc4' },
  autorregulacion:    { label: 'Autorregulación',     icon: '🌊', color: '#a78bfa' },
  automotivacion:     { label: 'Automotivación',      icon: '🔥', color: '#ffd166' },
  empatia:            { label: 'Empatía',              icon: '💞', color: '#ff8fa3' },
  habilidades:        { label: 'Habilidades Sociales', icon: '🤝', color: '#6ec6ff' },
};

/* ---------- Utilidades de almacenamiento ---------- */

function getEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('⚠️ Error leyendo localStorage:', e);
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function addEntry(entry) {
  const entries = getEntries();
  entries.unshift(entry); // lo más reciente primero
  saveEntries(entries);
}

function clearEntries() {
  localStorage.removeItem(STORAGE_KEY);
}

/* ---------- Fecha legible ---------- */

function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

/* ==========================================
   NAVEGACIÓN DEL MENÚ
   ========================================== */

const navLinks = document.querySelectorAll('.nav-link');
const panels = document.querySelectorAll('.panel');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const menuToggle = document.getElementById('menuToggle');

navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.dataset.section;

    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');

    panels.forEach(p => p.classList.remove('active'));
    document.getElementById(target).classList.add('active');

    if (target === 'resultados') {
      renderResultados();
    }

    closeMobileMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

function openMobileMenu() {
  sidebar.classList.add('open');
  overlay.classList.add('show');
}
function closeMobileMenu() {
  sidebar.classList.remove('open');
  overlay.classList.remove('show');
}
menuToggle.addEventListener('click', openMobileMenu);
overlay.addEventListener('click', closeMobileMenu);

/* ==========================================
   SELECTOR DE EMOJI (ESTADO DE ÁNIMO)
   ========================================== */

document.querySelectorAll('.entry-form').forEach(form => {
  const moodButtons = form.querySelectorAll('.mood-btn');
  moodButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      moodButtons.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      form.dataset.selectedMood = btn.dataset.mood;
    });
  });
});

/* ==========================================
   ENVÍO DE FORMULARIOS
   ========================================== */

document.querySelectorAll('.entry-form').forEach(form => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const sectionKey = form.dataset.section;
    const icon = form.dataset.icon;
    const label = form.dataset.label;
    const textareas = form.querySelectorAll('textarea');
    const mood = form.dataset.selectedMood || '🙂';
    const freqInput = form.querySelector('input[type="radio"]:checked');
    const freq = freqInput ? freqInput.value : 'Día';

    const answers = Array.from(textareas).map(t => t.value.trim()).filter(Boolean);

    if (answers.length === 0) {
      alert('✍️ Por favor escribe al menos una respuesta antes de guardar.');
      return;
    }

    const entry = {
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      section: sectionKey,
      label,
      icon,
      mood,
      freq,
      answers,
      timestamp: Date.now(),
    };

    addEntry(entry);

    // feedback visual
    const confirmMsg = form.querySelector('.confirm-msg');
    confirmMsg.hidden = false;
    setTimeout(() => { confirmMsg.hidden = true; }, 2500);

    form.reset();
    form.dataset.selectedMood = '';
    form.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));

    renderMiniList(sectionKey);
    renderResultados();
  });
});

/* ==========================================
   HISTORIAL POR SECCIÓN (mini lista)
   ========================================== */

function renderMiniList(sectionKey) {
  const list = document.querySelector(`.mini-list[data-list="${sectionKey}"]`);
  if (!list) return;

  const entries = getEntries().filter(e => e.section === sectionKey).slice(0, 5);

  if (entries.length === 0) {
    list.innerHTML = '<li class="empty-hint">Aún no tienes registros aquí 🌱</li>';
    return;
  }

  list.innerHTML = entries.map(e => `
    <li>
      <strong>${e.mood} ${formatDate(e.timestamp)}</strong> · ${e.freq}<br>
      ${e.answers.map(a => escapeHtml(a)).join(' — ')}
    </li>
  `).join('');
}

function renderAllMiniLists() {
  Object.keys(PILLARS).forEach(renderMiniList);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ==========================================
   RESULTADOS: CONSTELACIÓN + RECOMENDACIONES
   ========================================== */

function renderResultados() {
  renderConstellation();
  renderRecommendations();
  renderTimeline();
}

function renderConstellation() {
  const entries = getEntries();
  const keys = Object.keys(PILLARS);
  const counts = {};
  keys.forEach(k => counts[k] = entries.filter(e => e.section === k).length);
  const maxCount = Math.max(1, ...Object.values(counts));

  const cx = 230, cy = 210, orbit = 140;
  const nodes = keys.map((key, i) => {
    const angle = (Math.PI * 2 * i) / keys.length - Math.PI / 2;
    const x = cx + orbit * Math.cos(angle);
    const y = cy + orbit * Math.sin(angle);
    const count = counts[key];
    const r = 16 + (count / maxCount) * 22;
    return { key, x, y, r, count, ...PILLARS[key] };
  });

  const lines = nodes.map(n => `
    <line x1="${cx}" y1="${cy}" x2="${n.x}" y2="${n.y}"
      stroke="${n.color}" stroke-width="${1 + (n.count > 0 ? 1.5 : 0)}"
      stroke-opacity="${n.count > 0 ? 0.55 : 0.15}" />
  `).join('');

  const circles = nodes.map(n => `
    <circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="${n.color}"
      fill-opacity="${n.count > 0 ? 0.85 : 0.25}"
      stroke="${n.color}" stroke-width="2">
      <title>${n.label}: ${n.count} registro(s)</title>
    </circle>
    <text x="${n.x}" y="${n.y + n.r + 16}" text-anchor="middle"
      font-size="11" fill="#eef1f8" font-family="Manrope, sans-serif">
      ${n.icon} ${n.count}
    </text>
  `).join('');

  const svg = `
    <svg viewBox="0 0 460 420" xmlns="http://www.w3.org/2000/svg">
      ${lines}
      <circle cx="${cx}" cy="${cy}" r="26" fill="#f4f1ea" />
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="13" font-weight="700" fill="#101a2e" font-family="Fraunces, serif">TÚ</text>
      ${circles}
    </svg>
  `;

  document.getElementById('constellation').innerHTML = svg;

  const legend = document.getElementById('legend');
  legend.innerHTML = keys.map(k => `
    <li><span class="dot" style="background:${PILLARS[k].color}"></span>${PILLARS[k].icon} ${PILLARS[k].label}: <strong>${counts[k]}</strong></li>
  `).join('');
}

function renderRecommendations() {
  const entries = getEntries();
  const keys = Object.keys(PILLARS);
  const counts = {};
  keys.forEach(k => counts[k] = entries.filter(e => e.section === k).length);

  const box = document.getElementById('recommendations');

  if (entries.length === 0) {
    box.innerHTML = `
      <div class="rec-card">
        🌱 Aún no tienes registros. ¡Empieza por <strong>Autoconocimiento</strong> y descubre cómo te sientes hoy!
      </div>`;
    return;
  }

  const sorted = keys.sort((a, b) => counts[a] - counts[b]);
  const weakest = sorted[0];
  const strongest = sorted[sorted.length - 1];

  const tips = {
    autoconocimiento: '🧠 Dedica 2 minutos al día a nombrar tu emoción principal, sin juzgarla.',
    autorregulacion: '🌊 Antes de reaccionar, prueba respirar profundo 3 veces y contar hasta 10.',
    automotivacion: '🔥 Escribe una meta pequeña y alcanzable para hoy, celebra al cumplirla.',
    empatia: '💞 Pregúntale a alguien cómo se siente hoy y escucha sin interrumpir.',
    habilidades: '🤝 Practica una conversación breve prestando atención al lenguaje corporal del otro.',
  };

  let html = '';

  html += `
    <div class="rec-card warn">
      ⚠️ Tu pilar con menos práctica es <strong>${PILLARS[weakest].icon} ${PILLARS[weakest].label}</strong> (${counts[weakest]} registro(s)).<br>
      💡 Recomendación: ${tips[weakest]}
    </div>`;

  if (counts[strongest] > 0) {
    html += `
      <div class="rec-card good">
        🏆 ¡Vas muy bien en <strong>${PILLARS[strongest].icon} ${PILLARS[strongest].label}</strong> con ${counts[strongest]} registro(s)! Sigue así 💪
      </div>`;
  }

  const total = entries.length;
  html += `
    <div class="rec-card">
      📈 En total llevas <strong>${total}</strong> registro(s) de inteligencia emocional. Cada anotación te ayuda a conocerte mejor 🌟
    </div>`;

  box.innerHTML = html;
}

/* ==========================================
   LÍNEA DE TIEMPO
   ========================================== */

const filterFreq = document.getElementById('filterFreq');
const clearBtn = document.getElementById('clearBtn');

function renderTimeline() {
  const filter = filterFreq.value;
  let entries = getEntries();

  if (filter !== 'todos') {
    entries = entries.filter(e => e.freq === filter);
  }

  const list = document.getElementById('timelineList');

  if (entries.length === 0) {
    list.innerHTML = '<li class="empty-timeline">🕊️ Aún no hay registros en tu línea de tiempo. ¡Empieza a completar una sección!</li>';
    return;
  }

  list.innerHTML = entries.map(e => `
    <li class="timeline-item">
      <span class="timeline-icon">${e.icon}</span>
      <div class="timeline-body">
        <p class="t-label">${e.label} <span class="timeline-mood">${e.mood}</span></p>
        <p class="t-text">${e.answers.map(escapeHtml).join(' · ')}</p>
      </div>
      <div class="timeline-meta">
        ${formatDate(e.timestamp)}<br>⏱️ ${e.freq}
      </div>
    </li>
  `).join('');
}

filterFreq.addEventListener('change', renderTimeline);

clearBtn.addEventListener('click', () => {
  const sure = confirm('🗑️ ¿Seguro que quieres borrar TODO tu historial? Esta acción no se puede deshacer.');
  if (sure) {
    clearEntries();
    renderResultados();
    renderAllMiniLists();
    alert('✅ Historial eliminado correctamente.');
  }
});

/* ==========================================
   INICIALIZACIÓN
   ========================================== */

function init() {
  renderAllMiniLists();
  renderResultados();
}

document.addEventListener('DOMContentLoaded', init);