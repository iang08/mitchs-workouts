(() => {
  const state = {
    program: null,
    phaseId: 1,
    week: 1,
    workoutId: 'legs',
  };

  const el = {
    title: document.getElementById('program-title'),
    subtitle: document.getElementById('program-subtitle'),
    schedule: document.getElementById('weekly-schedule'),
    phaseTabs: document.getElementById('phase-tabs'),
    phaseInfo: document.getElementById('phase-info'),
    weekTabs: document.getElementById('week-tabs'),
    workoutTabs: document.getElementById('workout-tabs'),
    deloadBanner: document.getElementById('deload-banner'),
    workout: document.getElementById('workout'),
    achilles: document.getElementById('achilles-rule'),
  };

  async function init() {
    try {
      const res = await fetch('program.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`Failed to load program.json (${res.status})`);
      state.program = await res.json();
    } catch (err) {
      el.workout.innerHTML = `<div class="error">Couldn't load <code>program.json</code>: ${err.message}</div>`;
      return;
    }

    el.title.textContent = state.program.title;
    el.subtitle.textContent = state.program.subtitle || '';
    el.schedule.textContent = state.program.weeklySchedule || '';
    if (state.program.achillesRule) {
      el.achilles.innerHTML = `<strong>Achilles monitoring rule.</strong> ${escapeHtml(state.program.achillesRule)}`;
    }

    readHash();
    renderAll();

    window.addEventListener('hashchange', () => {
      readHash();
      renderAll();
    });
  }

  function readHash() {
    const m = location.hash.match(/^#(\d)\.(\d{1,2})\.([a-z]+)/);
    if (!m) return;
    const phaseId = parseInt(m[1], 10);
    const week = parseInt(m[2], 10);
    const workoutId = m[3];
    if (phaseId >= 1 && phaseId <= state.program.phases.length) state.phaseId = phaseId;
    if (week >= 1 && week <= 4) state.week = week;
    if (state.program.phases[state.phaseId - 1].workouts.some(w => w.id === workoutId)) {
      state.workoutId = workoutId;
    }
  }

  function writeHash() {
    const newHash = `#${state.phaseId}.${state.week}.${state.workoutId}`;
    if (location.hash !== newHash) {
      history.replaceState(null, '', newHash);
    }
  }

  function currentPhase() {
    return state.program.phases[state.phaseId - 1];
  }
  function currentWorkout() {
    return currentPhase().workouts.find(w => w.id === state.workoutId);
  }
  function isDeload() {
    return state.week === 4;
  }

  function renderAll() {
    renderPhaseTabs();
    renderPhaseInfo();
    renderWeekTabs();
    renderWorkoutTabs();
    renderDeloadBanner();
    renderWorkout();
    writeHash();
  }

  function renderPhaseTabs() {
    el.phaseTabs.innerHTML = '';
    state.program.phases.forEach(phase => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = `Phase ${phase.id}: ${phase.name}`;
      btn.setAttribute('aria-selected', String(phase.id === state.phaseId));
      btn.addEventListener('click', () => {
        state.phaseId = phase.id;
        // Reset workout selection if the workout id doesn't exist in the new phase
        if (!currentPhase().workouts.some(w => w.id === state.workoutId)) {
          state.workoutId = currentPhase().workouts[0].id;
        }
        renderAll();
      });
      el.phaseTabs.appendChild(btn);
    });
  }

  function renderPhaseInfo() {
    const phase = currentPhase();
    el.phaseInfo.innerHTML = `
      <h2>Phase ${phase.id} · ${escapeHtml(phase.name)}</h2>
      <div class="week-range">${escapeHtml(phase.weekRange)}</div>
      <p>${escapeHtml(phase.focus)}</p>
    `;
  }

  function renderWeekTabs() {
    el.weekTabs.innerHTML = '';
    for (let w = 1; w <= 4; w++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = w === 4 ? 'Wk 4 · Deload' : `Wk ${w}`;
      btn.dataset.deload = String(w === 4);
      btn.setAttribute('aria-selected', String(w === state.week));
      btn.addEventListener('click', () => {
        state.week = w;
        renderAll();
        // Reset all checkboxes when switching weeks — fresh session each time
      });
      el.weekTabs.appendChild(btn);
    }
  }

  function renderWorkoutTabs() {
    el.workoutTabs.innerHTML = '';
    currentPhase().workouts.forEach(w => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = w.name;
      btn.setAttribute('aria-selected', String(w.id === state.workoutId));
      btn.addEventListener('click', () => {
        state.workoutId = w.id;
        renderAll();
      });
      el.workoutTabs.appendChild(btn);
    });
  }

  function renderDeloadBanner() {
    if (isDeload() && currentPhase().deloadNote) {
      el.deloadBanner.hidden = false;
      el.deloadBanner.innerHTML = `<strong>Deload week.</strong> ${escapeHtml(currentPhase().deloadNote)}`;
    } else {
      el.deloadBanner.hidden = true;
      el.deloadBanner.innerHTML = '';
    }
  }

  function renderWorkout() {
    const workout = currentWorkout();
    const prefix = state.program.youtubeSearchPrefix || 'https://www.youtube.com/results?search_query=';

    const html = [
      `<div class="workout-header">`,
      `  <h2>${escapeHtml(workout.name)} <span style="color:var(--fg-subtle);font-weight:400">· Week ${state.week}</span></h2>`,
      `  <p class="theme">${escapeHtml(workout.theme)}</p>`,
      workout.duration ? `  <span class="duration">${escapeHtml(workout.duration)}</span>` : '',
      `</div>`,
    ];

    workout.blocks.forEach(block => {
      html.push(`<section class="block">`);
      html.push(`<h3>${escapeHtml(block.name)}</h3>`);
      block.exercises.forEach((ex, i) => {
        const cbId = `cb-${state.phaseId}-${state.week}-${workout.id}-${slug(block.name)}-${i}`;
        const searchTerm = ex.name.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
        const ytUrl = prefix + encodeURIComponent(searchTerm + ' exercise');
        html.push(`
          <div class="exercise">
            <input type="checkbox" id="${cbId}" />
            <div class="exercise-body">
              <a class="exercise-name" href="${ytUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(ex.name)}</a>
              ${ex.prescription ? `<span class="rx">${escapeHtml(ex.prescription)}</span>` : ''}
              ${ex.note ? `<p class="note">${escapeHtml(ex.note)}</p>` : ''}
            </div>
          </div>
        `);
      });
      html.push(`</section>`);
    });

    el.workout.innerHTML = html.join('\n');

    // Wire up checkbox visual state (per-session only — no persistence)
    el.workout.querySelectorAll('.exercise input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => {
        cb.closest('.exercise').classList.toggle('done', cb.checked);
      });
    });
  }

  function escapeHtml(s) {
    if (s == null) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  init();
})();
