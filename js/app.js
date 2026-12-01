/**
 * ============================================================================
 * CALENDARIO DE ADVIENTO · LÓGICA PRINCIPAL
 * Módulos:
 * 1. Time-Lock Logic (hora de red con fallback local + modo vista previa)
 * 2. Persistencia en localStorage (días abiertos, vales canjeados, quiz, deseos)
 * 3. Cuadrícula 24 días con animación de apertura 3D
 * 4. Modal editorial (cartas, vales canjeables + confeti, playlist, polaroid,
 *    mini-quiz interactivo, 12 razones, mapa de deseos, video, audio, gran final)
 * 5. Baúl de recuerdos con filtros y barra de progreso
 * 6. Contador regresivo a Navidad, nieve ambiental y música suave (Web Audio/MP3)
 * ============================================================================
 */

(function () {
  "use strict";

  const STORAGE_KEY = "calendario_adviento_amor_v1";
  const CONFIG = window.CALENDARIO_CONFIG || {};
  const DIAS = Array.isArray(window.DIAS_ADVIENTO) ? window.DIAS_ADVIENTO : [];
  const CANCIONES = window.CANCIONES_POR_DIA || {};

  // Estado principal de la aplicación
  const state = {
    now: new Date(),
    timeOffsetMs: 0, // Diferencia respecto a hora de red si está disponible
    timeSource: "local",
    previewMode: false,
    previewSimulatedDay: "all", // 'all' | '0' | '1'..'24'
    chestFilter: "all", // 'all' | 'vales' | 'recuerdos'
    activeModalDay: null,
    openedDays: [],
    redeemedVouchers: {}, // { [dia]: ISOString }
    quizResult: null, // { score, total }
    customWishes: [], // string[]
    finaleClueRevealed: false,
    musicPlaying: false,
    currentSongDay: 1
  };

  // Referencias DOM
  const els = {
    brandEdition: document.getElementById("brand-edition"),
    heroEyebrow: document.getElementById("hero-eyebrow"),
    heroTitle: document.getElementById("hero-title"),
    heroSubtitle: document.getElementById("hero-subtitle"),
    musicToggle: document.getElementById("music-toggle"),
    ambientAudioEl: document.getElementById("ambient-audio-el"),
    openedCountBadge: document.getElementById("opened-count-badge"),
    cdDays: document.getElementById("cd-days"),
    cdHours: document.getElementById("cd-hours"),
    cdMinutes: document.getElementById("cd-minutes"),
    cdSeconds: document.getElementById("cd-seconds"),
    countdownGrid: document.getElementById("countdown-grid"),
    countdownLabel: document.getElementById("countdown-label"),
    countdownCelebration: document.getElementById("countdown-celebration"),
    todayStatusText: document.getElementById("today-status-text"),
    todayStatusDot: document.getElementById("today-status-dot"),
    adventGrid: document.getElementById("advent-grid"),
    chestGrid: document.getElementById("chest-grid"),
    chestEmpty: document.getElementById("chest-empty"),
    chestProgressText: document.getElementById("chest-progress-text"),
    chestVouchersText: document.getElementById("chest-vouchers-text"),
    chestProgressBar: document.getElementById("chest-progress-bar"),
    chestProgressFill: document.getElementById("chest-progress-fill"),
    filterChips: document.querySelectorAll(".filter-chip"),
    modal: document.getElementById("day-modal"),
    modalClose: document.getElementById("modal-close"),
    modalDayPill: document.getElementById("modal-day-pill"),
    modalTypeTag: document.getElementById("modal-type-tag"),
    modalTitle: document.getElementById("modal-title"),
    modalDate: document.getElementById("modal-date"),
    modalBody: document.getElementById("modal-body"),
    modalPrevBtn: document.getElementById("modal-prev-btn"),
    modalNextBtn: document.getElementById("modal-next-btn"),
    toastContainer: document.getElementById("toast-container"),
    secretTrigger: document.getElementById("secret-preview-trigger"),
    previewBar: document.getElementById("preview-bar"),
    previewDaySelect: document.getElementById("preview-day-select"),
    previewOpenAll: document.getElementById("preview-open-all"),
    previewReset: document.getElementById("preview-reset"),
    previewExit: document.getElementById("preview-exit"),
    snowCanvas: document.getElementById("snow-canvas"),
    confettiCanvas: document.getElementById("confetti-canvas")
  };

  /* ========================================================================
     1. PERSISTENCIA (localStorage)
     ======================================================================== */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.openedDays)) state.openedDays = saved.openedDays;
      if (saved.redeemedVouchers && typeof saved.redeemedVouchers === "object") {
        state.redeemedVouchers = saved.redeemedVouchers;
      }
      if (saved.quizResult) state.quizResult = saved.quizResult;
      if (Array.isArray(saved.customWishes)) state.customWishes = saved.customWishes;
      if (typeof saved.finaleClueRevealed === "boolean") {
        state.finaleClueRevealed = saved.finaleClueRevealed;
      }
    } catch (err) {
      console.warn("No se pudo leer el estado guardado:", err);
    }
  }

  function saveState() {
    try {
      const payload = {
        openedDays: state.openedDays,
        redeemedVouchers: state.redeemedVouchers,
        quizResult: state.quizResult,
        customWishes: state.customWishes,
        finaleClueRevealed: state.finaleClueRevealed
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.warn("No se pudo guardar en localStorage:", err);
    }
  }

  /* ========================================================================
     2. MÓDULO DE FECHA Y TIME-LOCK LOGIC
     ======================================================================== */
  function getCurrentDate() {
    return new Date(Date.now() + state.timeOffsetMs);
  }

  async function syncNetworkTime() {
    // Intento no bloqueante de sincronizar hora de red; si falla o está offline usa hora local.
    if (typeof fetch !== "function") return;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    try {
      const res = await fetch("https://timeapi.io/api/time/current/zone?timeZone=UTC", {
        signal: controller.signal
      });
      if (!res.ok) throw new Error("Respuesta no válida");
      const data = await res.json();
      if (data && data.dateTime) {
        const netUtc = new Date(data.dateTime + "Z").getTime();
        if (!Number.isNaN(netUtc)) {
          state.timeOffsetMs = netUtc - Date.now();
          state.timeSource = "network";
          renderAll();
        }
      }
    } catch (_) {
      // Silencioso: continúa con la fecha local del dispositivo
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Devuelve { maxUnlockedDay, todayDay, isBeforeDecember, isChristmasOrAfter }
   */
  function getCalendarClockStatus() {
    if (state.previewMode) {
      if (state.previewSimulatedDay === "all") {
        return {
          maxUnlockedDay: 24,
          todayDay: 24,
          isBeforeDecember: false,
          isChristmasOrAfter: false
        };
      }
      const sim = parseInt(state.previewSimulatedDay, 10);
      if (sim === 0) {
        return {
          maxUnlockedDay: 0,
          todayDay: null,
          isBeforeDecember: true,
          isChristmasOrAfter: false
        };
      }
      return {
        maxUnlockedDay: sim,
        todayDay: sim,
        isBeforeDecember: false,
        isChristmasOrAfter: false
      };
    }

    const now = getCurrentDate();
    const year = CONFIG.anioObjetivo || now.getFullYear();
    const month = now.getMonth(); // 0 = enero, 11 = diciembre
    const day = now.getDate();

    if (now.getFullYear() > year) {
      return { maxUnlockedDay: 24, todayDay: null, isBeforeDecember: false, isChristmasOrAfter: true };
    }
    if (now.getFullYear() < year || month < 11) {
      return { maxUnlockedDay: 0, todayDay: null, isBeforeDecember: true, isChristmasOrAfter: false };
    }
    // Estamos en diciembre del año objetivo
    if (day >= 25) {
      return { maxUnlockedDay: 24, todayDay: null, isBeforeDecember: false, isChristmasOrAfter: true };
    }
    return {
      maxUnlockedDay: Math.min(day, 24),
      todayDay: day <= 24 ? day : null,
      isBeforeDecember: false,
      isChristmasOrAfter: false
    };
  }

  function isDayUnlocked(dayNum) {
    const clock = getCalendarClockStatus();
    return dayNum <= clock.maxUnlockedDay;
  }

  function getDaysUntilUnlock(dayNum) {
    const now = getCurrentDate();
    const year = CONFIG.anioObjetivo || now.getFullYear();
    const target = new Date(year, 11, dayNum, 0, 0, 0, 0);
    const diffMs = target.getTime() - now.getTime();
    return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  }

  /* ========================================================================
     3. CONTADOR REGRESIVO A NAVIDAD
     ======================================================================== */
  function updateCountdown() {
    const now = getCurrentDate();
    const year = CONFIG.anioObjetivo || now.getFullYear();
    const christmas = new Date(year, 11, 25, 0, 0, 0, 0);
    const diff = christmas.getTime() - now.getTime();

    if (diff <= 0) {
      els.countdownGrid.classList.add("hidden");
      els.countdownLabel.classList.add("hidden");
      els.countdownCelebration.classList.remove("hidden");
      return;
    }

    els.countdownGrid.classList.remove("hidden");
    els.countdownLabel.classList.remove("hidden");
    els.countdownCelebration.classList.add("hidden");

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    els.cdDays.textContent = String(days).padStart(2, "0");
    els.cdHours.textContent = String(hours).padStart(2, "0");
    els.cdMinutes.textContent = String(minutes).padStart(2, "0");
    els.cdSeconds.textContent = String(seconds).padStart(2, "0");
  }

  /* ========================================================================
     4. RENDERIZADO DE LA CUADRÍCULA DE 24 PUERTAS
     ======================================================================== */
  function getOrderedDays() {
    return [...DIAS].sort((a, b) => a.dia - b.dia);
  }

  function updateStatusBanner() {
    const clock = getCalendarClockStatus();
    if (state.previewMode) {
      if (state.previewSimulatedDay === "all") {
        els.todayStatusText.textContent = "Vista previa activa · Los 24 días están desbloqueados";
      } else if (state.previewSimulatedDay === "0") {
        els.todayStatusText.textContent = "Vista previa · Simulando antes del 1 de diciembre";
      } else {
        els.todayStatusText.textContent = `Vista previa · Simulando ${state.previewSimulatedDay} de diciembre`;
      }
      return;
    }

    if (clock.isBeforeDecember) {
      const faltan = getDaysUntilUnlock(1);
      els.todayStatusText.textContent =
        faltan === 1
          ? "Falta solo 1 día para abrir tu primer regalo (1 de diciembre)"
          : `Tu primer regalo se desbloquea el 1 de diciembre (faltan ${faltan} días)`;
    } else if (clock.isChristmasOrAfter) {
      els.todayStatusText.textContent = "¡Feliz Navidad, Mayhory! Todos los regalos están desbloqueados";
    } else {
      els.todayStatusText.textContent = `Hoy es ${clock.todayDay} de diciembre · ¡Tienes un regalo listo en el árbol!`;
    }
  }

  function renderGrid() {
    const clock = getCalendarClockStatus();
    const ordered = getOrderedDays();
    const rowPattern = Array.isArray(CONFIG.filasArbol) && CONFIG.filasArbol.reduce((a, b) => a + b, 0) === 24
      ? CONFIG.filasArbol
      : [1, 2, 3, 4, 3, 4, 5, 2];

    els.adventGrid.innerHTML = "";

    let cursor = 0;
    rowPattern.forEach((rowCount, rowIndex) => {
      const rowEl = document.createElement("div");
      rowEl.className = "tree-row";
      if (rowIndex === rowPattern.length - 1) {
        rowEl.classList.add("tree-row--trunk");
      }

      const slice = ordered.slice(cursor, cursor + rowCount);
      cursor += rowCount;

      slice.forEach((item) => {
        const unlocked = item.dia <= clock.maxUnlockedDay;
        const isOpened = state.openedDays.includes(item.dia);
        const isToday = unlocked && clock.todayDay === item.dia && !isOpened;
        const isRedeemed = Boolean(state.redeemedVouchers[item.dia]);

        const card = document.createElement("article");
        card.className = "door-card";
        card.setAttribute("role", "listitem");
        card.setAttribute("tabindex", "0");
        card.dataset.day = String(item.dia);

        if (item.dia === 24) card.classList.add("door-card--finale");

        if (!unlocked) {
          card.classList.add("is-locked");
          card.setAttribute("aria-label", `Día ${item.dia} de diciembre, bloqueado hasta el ${item.dia} de diciembre`);
        } else if (isOpened) {
          card.classList.add("is-opened");
          card.setAttribute("aria-label", `Día ${item.dia}, abierto: ${item.titulo}`);
        } else if (isToday) {
          card.classList.add("is-today");
          card.setAttribute("aria-label", `Día ${item.dia} de diciembre, disponible hoy. Toca para abrir`);
        } else {
          card.classList.add("is-available");
          card.setAttribute("aria-label", `Día ${item.dia} de diciembre, disponible para abrir`);
        }

        const iconHtml = !unlocked
          ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`
          : isOpened
            ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
            : `✦`;

        let chipHtml = "";
        if (!unlocked) {
          chipHtml = `<span class="door-chip">Cerrado</span>`;
        } else if (isToday) {
          chipHtml = `<span class="door-chip">¡Hoy!</span>`;
        } else if (isOpened && item.esVale && isRedeemed) {
          chipHtml = `<span class="door-chip door-chip--redeemed">Canjeado</span>`;
        } else if (isOpened) {
          chipHtml = `<span class="door-chip">Abierto</span>`;
        } else {
          chipHtml = `<span class="door-chip">Abrir</span>`;
        }

        // Importante: nunca renderizamos el texto secreto detrás de puertas bloqueadas
        // ni exponemos el título en el DOM mientras está cerrada.
        const behindHtml = unlocked
          ? `<div class="door-behind" aria-hidden="true"><span class="door-behind__spark">✦</span></div>`
          : "";

        card.innerHTML = `
          ${behindHtml}
          <div class="door-leaf">
            <div class="door-face door-face--front">
              <div class="door-top">
                <span class="door-date-label">${item.dia}d</span>
                <span class="door-state-icon" aria-hidden="true">${iconHtml}</span>
              </div>
              <div class="door-center">
                <div class="door-number">${item.dia}</div>
              </div>
              <div class="door-bottom">
                ${chipHtml}
              </div>
            </div>
            <div class="door-face door-face--back" aria-hidden="true"></div>
          </div>
        `;

        const handleActivate = () => handleDoorClick(item, card, unlocked, isOpened);
        card.addEventListener("click", handleActivate);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleActivate();
          }
        });

        rowEl.appendChild(card);
      });

      els.adventGrid.appendChild(rowEl);
    });
  }

  function handleDoorClick(item, cardEl, unlocked, alreadyOpened) {
    if (!unlocked) {
      cardEl.classList.remove("is-shaking");
      void cardEl.offsetWidth; // Reiniciar animación
      cardEl.classList.add("is-shaking");

      const faltan = getDaysUntilUnlock(item.dia);
      const nombre = CONFIG.nombreCorto || "amor";
      const faltaTexto = state.previewMode
        ? `Este regalo se desbloquea el ${item.dia} de diciembre.`
        : faltan === 1
          ? `¡Casi, ${nombre}! El regalo del día ${item.dia} se desbloquea mañana (${item.dia} de diciembre).`
          : `Paciencia, ${nombre} ✨ El regalo del día ${item.dia} se desbloquea el ${item.dia} de diciembre (faltan ${faltan} días).`;
      showToast(faltaTexto);
      return;
    }

    if (!alreadyOpened) {
      if (cardEl.classList.contains("is-opening")) return;
      // Animación 3D de apertura de puerta antes de abrir el modal
      cardEl.classList.add("is-opening");
      if (!state.openedDays.includes(item.dia)) {
        state.openedDays.push(item.dia);
        state.openedDays.sort((a, b) => a - b);
        saveState();
      }

      setTimeout(() => {
        openModal(item.dia);
        renderGrid();
        renderChest();
        if (item.dia === 24) {
          launchConfetti(90);
        }
      }, 520);
    } else {
      openModal(item.dia);
    }
  }

  /* ========================================================================
     5. MODAL DE SORPRESA DEL DÍA
     ======================================================================== */
  function openModal(dayNum) {
    const item = DIAS.find((d) => d.dia === dayNum);
    if (!item) return;

    state.activeModalDay = dayNum;
    els.modalDayPill.textContent = `Día ${item.dia}`;
    els.modalTypeTag.textContent = item.tipo;
    els.modalTitle.textContent = item.titulo;
    els.modalDate.textContent = `${item.dia} de diciembre`;

    els.modalBody.innerHTML = buildModalContent(item);
    bindModalInteractions(item);

    // Navegación entre días desbloqueados
    const prevUnlocked = getAdjacentUnlockedDay(dayNum, -1);
    const nextUnlocked = getAdjacentUnlockedDay(dayNum, 1);

    els.modalPrevBtn.disabled = !prevUnlocked;
    els.modalPrevBtn.dataset.target = prevUnlocked ? String(prevUnlocked) : "";

    els.modalNextBtn.disabled = !nextUnlocked;
    els.modalNextBtn.dataset.target = nextUnlocked ? String(nextUnlocked) : "";

    els.modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    els.modalClose.focus();

    // Si la música está encendida, cambia automáticamente a la canción de este día
    if (state.musicPlaying && state.currentSongDay !== dayNum) {
      ambientMusic.playDay(dayNum, true);
    }
  }

  function closeModal() {
    // Pausar cualquier audio/video dentro del modal al cerrar
    els.modalBody.querySelectorAll("audio, video").forEach((m) => {
      try { m.pause(); } catch (_) {}
    });
    els.modal.classList.add("hidden");
    document.body.style.overflow = "";
    state.activeModalDay = null;
  }

  function getAdjacentUnlockedDay(currentDay, step) {
    let candidate = currentDay + step;
    while (candidate >= 1 && candidate <= 24) {
      if (isDayUnlocked(candidate) && state.openedDays.includes(candidate)) {
        return candidate;
      }
      candidate += step;
    }
    return null;
  }

  function buildModalContent(item) {
    const paragraphsHtml = (item.parrafos || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");

    const quoteHtml = item.cita
      ? `<blockquote class="modal-quote">${escapeHtml(item.cita)}</blockquote>`
      : "";

    let extraHtml = "";

    // 1) Vale / Cuponera canjeable
    if (item.esVale && item.vale) {
      const redeemedAt = state.redeemedVouchers[item.dia];
      const isRedeemed = Boolean(redeemedAt);

      extraHtml += `
        <div class="voucher-ticket" id="voucher-ticket">
          <p class="voucher-ticket__eyebrow">Cuponera Digital · ${escapeHtml(item.vale.codigo || `VALE-${item.dia}`)}</p>
          <h3 class="voucher-ticket__title">${escapeHtml(item.vale.titulo)}</h3>
          <p class="voucher-ticket__detail">${escapeHtml(item.vale.detalle)}</p>
          <div class="voucher-ticket__footer">
            <span class="voucher-validity">✦ ${escapeHtml(item.vale.validez)}</span>
            ${
              isRedeemed
                ? `<span class="voucher-stamp">Canjeado ✓</span>`
                : `<button type="button" class="btn-primary" id="redeem-voucher-btn">Canjear vale</button>`
            }
          </div>
          ${
            isRedeemed
              ? `<p class="voucher-redeemed-meta">Canjeado el ${formatTimestamp(redeemedAt)} · ¡Promesa registrada!</p>`
              : ""
          }
        </div>
      `;
    }

    // 2) Playlist personalizada (Día 3)
    if (item.formato === "playlist" && item.playlist) {
      const tracksHtml = (item.playlist.canciones || [])
        .map(
          (c) => `
          <li>
            <strong>♪ ${escapeHtml(c.titulo)}</strong>
            <span>${escapeHtml(c.artista)}</span>
          </li>`
        )
        .join("");

      extraHtml += `
        <div class="playlist-card">
          <div class="playlist-card__head">
            <div class="vinyl-disc" aria-hidden="true"></div>
            <div>
              <div style="font-size:0.72rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--gold-soft);">
                ${escapeHtml(item.playlist.plataforma)}
              </div>
              <div style="font-family:var(--font-serif);font-size:1.18rem;font-weight:600;">
                ${escapeHtml(item.playlist.nombre)}
              </div>
            </div>
          </div>
          <ul class="playlist-tracks">${tracksHtml}</ul>
          <a href="${escapeAttr(item.playlist.url)}" target="_blank" rel="noopener noreferrer" class="btn-primary">
            ♫ ${escapeHtml(item.playlist.textoBoton || "Escuchar playlist")}
          </a>
        </div>
      `;
    }

    // 3) Regalo físico / pista (Días 4, 10, 14, 18)
    if (item.formato === "regalo" && item.pistaFisica) {
      extraHtml += `
        <div class="gift-hint-box">
          <strong>🎁 Nota especial:</strong> ${escapeHtml(item.pistaFisica)}
        </div>
      `;
    }

    // 4) Foto especial polaroid (Día 6)
    if (item.formato === "foto" && item.foto) {
      const fallbackSvg = buildPolaroidFallbackSvg();
      extraHtml += `
        <figure class="polaroid-frame">
          <div class="polaroid-photo-wrap">
            <img
              id="polaroid-img"
              src="${escapeAttr(item.foto.src)}"
              alt="${escapeAttr(item.foto.pie)}"
              data-fallback="${escapeAttr(fallbackSvg)}"
            />
          </div>
          <figcaption class="polaroid-caption">${escapeHtml(item.foto.pie)}</figcaption>
        </figure>
      `;
    }

    // 5) Mini-quiz interactivo (Día 9)
    if (item.formato === "quiz" && Array.isArray(item.quiz)) {
      extraHtml += `<div class="quiz-box" id="quiz-box"></div>`;
    }

    // 6) Lista de 12 razones (Día 12)
    if (item.formato === "lista" && Array.isArray(item.razones)) {
      const itemsHtml = item.razones
        .map(
          (r, idx) => `
          <li class="reason-card">
            <span class="reason-card__num">${idx + 1}</span>
            <span>${escapeHtml(r)}</span>
          </li>`
        )
        .join("");
      extraHtml += `<ol class="reasons-list">${itemsHtml}</ol>`;
    }

    // 7) Video corto (Día 16)
    if (item.formato === "video" && item.video) {
      extraHtml += `
        <div class="media-box" id="video-media-box">
          <video id="day-video-el" controls playsinline preload="metadata">
            <source src="${escapeAttr(item.video.src)}" type="video/mp4" />
          </video>
          <div class="media-fallback hidden" id="video-fallback">
            <p style="margin:0 0 0.75rem;">${escapeHtml(item.video.mensajeAlternativo)}</p>
            ${
              item.video.enlaceExterno
                ? `<a href="${escapeAttr(item.video.enlaceExterno)}" target="_blank" rel="noopener noreferrer" class="btn-primary">Ver video dedicado</a>`
                : ""
            }
          </div>
        </div>
      `;
    }

    // 8) Mapa de deseos para el próximo año (Día 19)
    if (item.formato === "deseos" && Array.isArray(item.deseos)) {
      const baseWishes = item.deseos
        .map(
          (w) => `
          <div class="wish-card">
            <span class="wish-card__kicker">${escapeHtml(w.etiqueta)}</span>
            <h3 class="wish-card__title">${escapeHtml(w.titulo)}</h3>
            <p class="wish-card__desc">${escapeHtml(w.descripcion)}</p>
          </div>`
        )
        .join("");

      extraHtml += `
        <div class="wishes-grid" id="wishes-grid">
          ${baseWishes}
        </div>
        <form class="wish-form" id="wish-form">
          <input
            type="text"
            id="wish-input"
            class="wish-input"
            maxlength="120"
            placeholder="Agrega un deseo o lugar que quieras vivir conmigo..."
            aria-label="Agrega un deseo para el próximo año"
          />
          <button type="submit" class="btn-primary">Añadir deseo</button>
        </form>
      `;
    }

    // 9) Nota de voz / Audio (Día 22)
    if (item.formato === "audio" && item.audio) {
      extraHtml += `
        <div class="media-box" id="audio-media-box">
          <div class="audio-player" id="custom-audio-player">
            <button type="button" class="audio-play-btn" id="voice-play-btn" aria-label="Reproducir o pausar nota de voz">▶</button>
            <div class="audio-track-info">
              <div class="audio-track-title">${escapeHtml(item.audio.titulo)}</div>
              <input type="range" class="audio-seek" id="voice-seek" min="0" max="100" value="0" aria-label="Progreso del audio" />
              <div class="audio-time">
                <span id="voice-current">0:00</span>
                <span id="voice-duration">0:00</span>
              </div>
            </div>
          </div>
          <audio id="day-audio-el" preload="metadata">
            <source src="${escapeAttr(item.audio.src)}" type="audio/mpeg" />
          </audio>
          <div class="media-fallback hidden" id="audio-fallback">
            <p style="margin:0 0 0.5rem;"><strong>Nota de voz pendiente de archivo</strong> (<code>assets/audio/dia22.mp3</code>)</p>
            <p style="margin:0;font-style:italic;">${escapeHtml(item.audio.transcripcion)}</p>
          </div>
        </div>
      `;
    }

    // 10) Gran Final Día 24
    if (item.formato === "final" && item.pistaRegaloPrincipal) {
      const revealed = state.finaleClueRevealed;
      extraHtml += `
        <div class="finale-clue-box">
          <p class="finale-clue-box__label">Sobre Secreto · Nochebuena</p>
          ${
            revealed
              ? `<p class="finale-clue-secret">${escapeHtml(item.pistaRegaloPrincipal)}</p>`
              : `<button type="button" class="btn-primary" id="reveal-finale-btn">Revelar pista de tu regalo principal ✨</button>
                 <p class="finale-clue-secret hidden" id="finale-clue-secret">${escapeHtml(item.pistaRegaloPrincipal)}</p>`
          }
        </div>
      `;
    }

    const signatureHtml = item.firma
      ? `<p class="modal-signature">${escapeHtml(item.firma)}</p>`
      : "";

    return `
      <div class="modal-letter">
        ${paragraphsHtml}
        ${quoteHtml}
      </div>
      ${extraHtml}
      ${signatureHtml}
    `;
  }

  function bindModalInteractions(item) {
    // Canje de vale
    const redeemBtn = document.getElementById("redeem-voucher-btn");
    if (redeemBtn) {
      redeemBtn.addEventListener("click", () => {
        const nowIso = getCurrentDate().toISOString();
        state.redeemedVouchers[item.dia] = nowIso;
        saveState();
        launchConfetti(85);
        showToast(`¡Vale canjeado! "${item.vale.titulo}" queda registrado ✨`);
        openModal(item.dia); // Re-render modal con sello CANJEADO
        renderGrid();
        renderChest();
      });
    }

    // Fallback elegante de foto Polaroid si aún no existe el archivo
    const polaroidImg = document.getElementById("polaroid-img");
    if (polaroidImg) {
      polaroidImg.addEventListener("error", () => {
        if (polaroidImg.dataset.appliedFallback) return;
        polaroidImg.dataset.appliedFallback = "1";
        polaroidImg.src = polaroidImg.dataset.fallback;
      });
    }

    // Mini-quiz interactivo (Día 9)
    if (item.formato === "quiz" && Array.isArray(item.quiz)) {
      initQuiz(item.quiz);
    }

    // Video fallback (Día 16)
    const videoEl = document.getElementById("day-video-el");
    if (videoEl) {
      const fallback = document.getElementById("video-fallback");
      const showVideoFallback = () => {
        videoEl.classList.add("hidden");
        if (fallback) fallback.classList.remove("hidden");
      };
      videoEl.addEventListener("error", showVideoFallback);
      const sourceEl = videoEl.querySelector("source");
      if (sourceEl) sourceEl.addEventListener("error", showVideoFallback);
    }

    // Deseos interactivos (Día 19)
    if (item.formato === "deseos") {
      renderCustomWishes();
      const wishForm = document.getElementById("wish-form");
      const wishInput = document.getElementById("wish-input");
      if (wishForm && wishInput) {
        wishForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const val = wishInput.value.trim();
          if (!val) return;
          state.customWishes.push(val);
          saveState();
          wishInput.value = "";
          renderCustomWishes();
          showToast("Deseo guardado en nuestro mapa del próximo año ✨");
        });
      }
    }

    // Reproductor de nota de voz (Día 22)
    const audioEl = document.getElementById("day-audio-el");
    if (audioEl) {
      initVoicePlayer(audioEl);
    }

    // Revelar pista secreta (Día 24)
    const revealFinaleBtn = document.getElementById("reveal-finale-btn");
    if (revealFinaleBtn) {
      revealFinaleBtn.addEventListener("click", () => {
        state.finaleClueRevealed = true;
        saveState();
        revealFinaleBtn.classList.add("hidden");
        const secretEl = document.getElementById("finale-clue-secret");
        if (secretEl) secretEl.classList.remove("hidden");
        launchConfetti(110);
      });
    }
  }

  function renderCustomWishes() {
    const grid = document.getElementById("wishes-grid");
    if (!grid) return;
    grid.querySelectorAll(".wish-card--custom").forEach((n) => n.remove());

    state.customWishes.forEach((wishText, idx) => {
      const card = document.createElement("div");
      card.className = "wish-card wish-card--custom";
      card.innerHTML = `
        <span class="wish-card__kicker">Tu deseo #${idx + 1} ♥</span>
        <h3 class="wish-card__title">${escapeHtml(wishText)}</h3>
        <p class="wish-card__desc">Promesa agregada por ti para cumplirla juntos.</p>
      `;
      grid.appendChild(card);
    });
  }

  function initQuiz(questions) {
    const box = document.getElementById("quiz-box");
    if (!box) return;

    let currentIndex = 0;
    let score = 0;

    function renderQuestion() {
      const q = questions[currentIndex];
      box.innerHTML = `
        <div class="quiz-progress">
          <span>Pregunta ${currentIndex + 1} de ${questions.length}</span>
          <span>Aciertos: ${score}</span>
        </div>
        <h3 class="quiz-question">${escapeHtml(q.pregunta)}</h3>
        <div class="quiz-options">
          ${q.opciones
            .map(
              (opt, idx) =>
                `<button type="button" class="quiz-option" data-idx="${idx}">${escapeHtml(opt)}</button>`
            )
            .join("")}
        </div>
        <div class="quiz-feedback hidden" id="quiz-feedback"></div>
        <div style="margin-top:0.9rem;text-align:right;">
          <button type="button" class="btn-primary hidden" id="quiz-next-btn">
            ${currentIndex === questions.length - 1 ? "Ver resultado" : "Siguiente →"}
          </button>
        </div>
      `;

      const optionBtns = box.querySelectorAll(".quiz-option");
      const feedbackEl = box.querySelector("#quiz-feedback");
      const nextBtn = box.querySelector("#quiz-next-btn");

      optionBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = parseInt(btn.dataset.idx, 10);
          optionBtns.forEach((b, idx) => {
            b.disabled = true;
            if (idx === q.correcta) b.classList.add("is-correct");
          });

          if (picked === q.correcta) {
            score++;
            feedbackEl.textContent = `♥ ${q.explicacion}`;
          } else {
            btn.classList.add("is-wrong");
            feedbackEl.textContent = `Casi 😄 ${q.explicacion}`;
          }
          feedbackEl.classList.remove("hidden");
          nextBtn.classList.remove("hidden");
        });
      });

      nextBtn.addEventListener("click", () => {
        currentIndex++;
        if (currentIndex < questions.length) {
          renderQuestion();
        } else {
          state.quizResult = { score, total: questions.length };
          saveState();
          renderResult();
          launchConfetti(60);
        }
      });
    }

    function renderResult() {
      const res = state.quizResult || { score, total: questions.length };
      const msg =
        res.score === res.total
          ? "¡Puntaje perfecto! Nos conocemos de memoria (y te ganaste un abrazo gigante)."
          : "Lo mejor de este quiz es que nos quedan mil historias más por crear juntos ♥";

      box.innerHTML = `
        <div class="quiz-result">
          <p class="quiz-result__score">${res.score} / ${res.total}</p>
          <p style="margin:0 0 1.1rem;color:var(--text-dark-muted);">${escapeHtml(msg)}</p>
          <button type="button" class="btn-secondary" id="quiz-replay-btn">Volver a jugar</button>
        </div>
      `;
      box.querySelector("#quiz-replay-btn").addEventListener("click", () => {
        currentIndex = 0;
        score = 0;
        renderQuestion();
      });
    }

    if (state.quizResult) {
      renderResult();
    } else {
      renderQuestion();
    }
  }

  function initVoicePlayer(audioEl) {
    const playBtn = document.getElementById("voice-play-btn");
    const seek = document.getElementById("voice-seek");
    const curLabel = document.getElementById("voice-current");
    const durLabel = document.getElementById("voice-duration");
    const playerWrap = document.getElementById("custom-audio-player");
    const fallback = document.getElementById("audio-fallback");

    const showAudioFallback = () => {
      if (playerWrap) playerWrap.classList.add("hidden");
      if (fallback) fallback.classList.remove("hidden");
    };

    audioEl.addEventListener("error", showAudioFallback);
    const sourceEl = audioEl.querySelector("source");
    if (sourceEl) sourceEl.addEventListener("error", showAudioFallback);

    audioEl.addEventListener("loadedmetadata", () => {
      durLabel.textContent = formatAudioTime(audioEl.duration);
    });

    audioEl.addEventListener("timeupdate", () => {
      if (!audioEl.duration) return;
      seek.value = String((audioEl.currentTime / audioEl.duration) * 100);
      curLabel.textContent = formatAudioTime(audioEl.currentTime);
    });

    audioEl.addEventListener("ended", () => {
      playBtn.textContent = "▶";
    });

    playBtn.addEventListener("click", () => {
      if (audioEl.paused) {
        audioEl.play().then(() => {
          playBtn.textContent = "❚❚";
        }).catch(showAudioFallback);
      } else {
        audioEl.pause();
        playBtn.textContent = "▶";
      }
    });

    seek.addEventListener("input", () => {
      if (!audioEl.duration) return;
      audioEl.currentTime = (Number(seek.value) / 100) * audioEl.duration;
    });
  }

  /* ========================================================================
     6. BAÚL DE RECUERDOS
     ======================================================================== */
  function renderChest() {
    const openedItems = DIAS.filter((d) => state.openedDays.includes(d.dia));
    const totalOpened = openedItems.length;
    const totalVouchers = DIAS.filter((d) => d.esVale).length;
    const redeemedCount = Object.keys(state.redeemedVouchers).length;

    els.openedCountBadge.textContent = `${totalOpened}/24`;
    els.chestProgressText.textContent = `${totalOpened} de 24 regalos abiertos`;
    els.chestVouchersText.textContent = `${redeemedCount} de ${totalVouchers} vales canjeados`;
    els.chestProgressBar.setAttribute("aria-valuenow", String(totalOpened));
    els.chestProgressFill.style.width = `${(totalOpened / 24) * 100}%`;

    const filtered = openedItems.filter((item) => {
      if (state.chestFilter === "vales") return Boolean(item.esVale);
      if (state.chestFilter === "recuerdos") return !item.esVale;
      return true;
    });

    els.chestGrid.innerHTML = "";

    if (filtered.length === 0) {
      els.chestEmpty.classList.remove("hidden");
      const emptyTitle = els.chestEmpty.querySelector(".chest-empty__title");
      if (totalOpened > 0) {
        emptyTitle.textContent = "Aún no hay recuerdos abiertos en esta categoría";
      } else {
        emptyTitle.textContent = "Tu baúl aún está esperando su primer recuerdo";
      }
      return;
    }

    els.chestEmpty.classList.add("hidden");

    filtered.forEach((item) => {
      const isRedeemed = Boolean(state.redeemedVouchers[item.dia]);
      let badgeText = item.tipo;
      let badgeClass = "chest-item__badge";

      if (item.esVale) {
        badgeText = isRedeemed ? "Vale canjeado ✓" : "Vale disponible";
        badgeClass += isRedeemed ? " chest-item__badge--redeemed" : " chest-item__badge--voucher";
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chest-item";
      btn.innerHTML = `
        <div class="chest-item__top">
          <span class="chest-item__day">Día ${item.dia}</span>
          <span class="${badgeClass}">${escapeHtml(badgeText)}</span>
        </div>
        <h3 class="chest-item__title">${escapeHtml(item.titulo)}</h3>
        <p class="chest-item__excerpt">${escapeHtml(item.resumen)}</p>
      `;
      btn.addEventListener("click", () => openModal(item.dia));
      els.chestGrid.appendChild(btn);
    });
  }

  /* ========================================================================
     7. MÚSICA DEL DÍA (24 CANCIONES DIFERENTES: WEB AUDIO + MP3 OPCIONAL)
     ======================================================================== */
  const NOTE_FREQ = {
    R: 0,
    G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63,
    F4: 349.23, Fs4: 369.99, G4: 392.0, Gs4: 415.3, A4: 440.0, As4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25,
    F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0
  };

  // 24 melodías distintas (tempo en ms por negra + secuencia [nota, duración])
  const DAILY_MELODIES = {
    // 1. Noche de Paz
    1: { tempo: 460, notes: [["G4",1.5],["A4",0.5],["G4",1],["E4",3],["G4",1.5],["A4",0.5],["G4",1],["E4",3],["D5",2],["D5",1],["B4",3],["C5",2],["C5",1],["G4",3],["A4",2],["A4",1],["C5",1.5],["B4",0.5],["A4",1],["G4",1.5],["A4",0.5],["G4",1],["E4",3]] },
    // 2. Jingle Bells
    2: { tempo: 340, notes: [["E4",1],["E4",1],["E4",2],["E4",1],["E4",1],["E4",2],["E4",1],["G4",1],["C4",1.5],["D4",0.5],["E4",4],["F4",1],["F4",1],["F4",1.5],["F4",0.5],["F4",1],["E4",1],["E4",1],["E4",0.5],["E4",0.5],["E4",1],["D4",1],["D4",1],["E4",1],["D4",2],["G4",2]] },
    // 3. We Wish You a Merry Christmas
    3: { tempo: 360, notes: [["D4",1],["G4",1],["G4",0.5],["A4",0.5],["G4",0.5],["Fs4",0.5],["E4",1],["E4",1],["E4",1],["A4",1],["A4",0.5],["B4",0.5],["A4",0.5],["G4",0.5],["Fs4",1],["D4",1],["D4",1],["B4",1],["B4",0.5],["C5",0.5],["B4",0.5],["A4",0.5],["G4",1],["E4",1],["D4",0.5],["D4",0.5],["E4",1],["A4",1],["Fs4",1],["G4",2]] },
    // 4. Campana sobre Campana
    4: { tempo: 370, notes: [["G4",1],["G4",1],["G4",1],["G4",0.5],["Fs4",0.5],["G4",1],["A4",1],["Fs4",2],["A4",1],["A4",1],["A4",1],["A4",0.5],["G4",0.5],["A4",1],["B4",1],["G4",2],["B4",1],["C5",1],["D5",2],["C5",1],["B4",1],["A4",2],["G4",1],["A4",1],["B4",1],["A4",1],["G4",2]] },
    // 5. Abeto de Navidad (O Tannenbaum)
    5: { tempo: 420, notes: [["C4",1],["F4",1.5],["F4",0.5],["F4",1],["G4",1],["A4",1.5],["A4",0.5],["A4",2],["A4",0.5],["G4",0.5],["A4",1],["As4",1],["E4",1],["G4",1],["F4",3]] },
    // 6. Deck the Halls
    6: { tempo: 320, notes: [["G4",1.5],["F4",0.5],["E4",1],["D4",1],["C4",1],["D4",1],["E4",1],["C4",1],["D4",0.5],["E4",0.5],["F4",0.5],["D4",0.5],["E4",1.5],["D4",0.5],["C4",1],["B3",1],["C4",2]] },
    // 7. Joy to the World
    7: { tempo: 350, notes: [["C5",2],["B4",1.5],["A4",0.5],["G4",3],["F4",1],["E4",2],["D4",2],["C4",3],["G4",1],["A4",3],["A4",1],["B4",3],["B4",1],["C5",3]] },
    // 8. Adeste Fideles
    8: { tempo: 410, notes: [["G4",1],["G4",2],["D4",1],["G4",1],["A4",2],["D4",2],["B4",1],["A4",1],["B4",1],["C5",1],["B4",2],["A4",1],["G4",1],["G4",2],["Fs4",1],["E4",1],["Fs4",1],["G4",1],["A4",1],["B4",1],["Fs4",2],["E4",1.5],["D4",0.5],["D4",3]] },
    // 9. El Tamborilero
    9: { tempo: 430, notes: [["C4",2],["D4",1],["E4",2],["E4",1],["E4",1],["E4",1],["F4",0.5],["E4",0.5],["F4",1],["E4",3],["R",1],["C4",1],["D4",1],["E4",1],["E4",1],["E4",1],["E4",1],["F4",0.5],["E4",0.5],["F4",1],["E4",3]] },
    // 10. Los Peces en el Río
    10: { tempo: 330, notes: [["E4",1],["A4",1],["A4",1],["A4",1],["B4",1],["C5",1],["B4",1],["A4",1],["Gs4",2],["E4",1],["B4",1],["B4",1],["B4",1],["C5",1],["D5",1],["C5",1],["B4",1],["A4",2]] },
    // 11. Hark! The Herald Angels Sing
    11: { tempo: 360, notes: [["C4",1],["F4",1],["F4",1.5],["E4",0.5],["F4",1],["A4",1],["A4",1],["G4",1],["C5",1],["C5",1],["C5",1.5],["As4",0.5],["A4",1],["G4",1],["A4",2],["C4",1],["F4",1],["F4",1.5],["E4",0.5],["F4",1],["A4",1],["A4",1],["G4",1],["C5",1],["G4",1],["G4",1.5],["E4",0.5],["E4",1],["D4",1],["C4",2]] },
    // 12. Mi Burrito Sabanero
    12: { tempo: 310, notes: [["C4",1],["F4",1],["F4",1],["F4",1],["F4",1],["A4",1],["G4",1],["F4",1],["G4",2],["E4",1],["G4",1],["G4",1],["G4",1],["G4",1],["As4",1],["A4",1],["G4",1],["A4",2],["F4",1],["A4",1],["A4",1],["C5",1],["As4",1],["A4",1],["G4",1],["F4",2]] },
    // 13. Away in a Manger
    13: { tempo: 430, notes: [["C5",1],["C5",1],["As4",1],["A4",1],["A4",1],["G4",1],["F4",1],["F4",1],["E4",1],["D4",1],["C4",2],["C4",1],["D4",1],["C4",1],["D4",1],["G4",1],["E4",1],["C4",1],["A4",1],["G4",1],["F4",3]] },
    // 14. Canon de Pachelbel (Caja Musical)
    14: { tempo: 440, notes: [["Fs5",2],["E5",2],["D5",2],["Cs5",2],["B4",2],["A4",2],["B4",2],["Cs5",2],["D5",1],["Fs5",1],["A5",1],["G5",1],["Fs5",1],["D5",1],["Fs5",1],["E5",1],["D5",1],["B4",1],["D5",1],["A4",1],["G4",1],["B4",1],["A4",2]] },
    // 15. Estrella de Belén
    15: { tempo: 410, notes: [["C4",1],["C4",1],["G4",1],["G4",1],["A4",1],["A4",1],["G4",2],["F4",1],["F4",1],["E4",1],["E4",1],["D4",1],["D4",1],["C4",2],["G4",1],["G4",1],["F4",1],["F4",1],["E4",1],["E4",1],["D4",2]] },
    // 16. O Little Town of Bethlehem
    16: { tempo: 430, notes: [["A4",1],["A4",1],["A4",1],["Gs4",1],["A4",1],["C5",1],["As4",1],["D4",1],["G4",1],["F4",1],["E4",0.5],["F4",0.5],["G4",1],["C4",1],["A4",3]] },
    // 17. The First Noel
    17: { tempo: 400, notes: [["E4",0.5],["D4",0.5],["C4",1.5],["D4",0.5],["E4",0.5],["F4",0.5],["G4",2],["A4",0.5],["B4",0.5],["C5",1],["B4",1],["A4",1],["G4",2],["A4",0.5],["B4",0.5],["C5",1],["B4",1],["A4",1],["G4",1],["A4",1],["B4",1],["C5",1],["G4",1],["F4",1],["E4",2]] },
    // 18. Auld Lang Syne (Vals de Fin de Año)
    18: { tempo: 430, notes: [["C4",1],["F4",1.5],["E4",0.5],["F4",1],["A4",1],["G4",1.5],["F4",0.5],["G4",1],["A4",1],["F4",1.5],["F4",0.5],["A4",1],["C5",1],["D5",3],["D5",1],["C5",1.5],["A4",0.5],["A4",1],["F4",1],["G4",1.5],["F4",0.5],["G4",1],["A4",1],["F4",1.5],["D4",0.5],["D4",1],["C4",1],["F4",3]] },
    // 19. Greensleeves (Qué Niño es Este)
    19: { tempo: 430, notes: [["A4",1],["C5",2],["D5",1],["E5",1.5],["F5",0.5],["E5",1],["D5",2],["B4",1],["G4",1.5],["A4",0.5],["B4",1],["C5",2],["A4",1],["A4",1.5],["Gs4",0.5],["A4",1],["B4",2],["Gs4",1],["E4",2]] },
    // 20. Ángeles Cantando Están
    20: { tempo: 350, notes: [["A4",1],["A4",1],["A4",1],["C5",1],["C5",1.5],["As4",0.5],["A4",2],["A4",1],["G4",1],["A4",1],["C5",1],["A4",1.5],["G4",0.5],["F4",2],["C5",1.5],["D5",0.5],["C5",0.5],["As4",0.5],["A4",0.5],["As4",0.5],["C5",0.5],["As4",0.5],["A4",0.5],["G4",0.5],["A4",1],["G4",1],["F4",2]] },
    // 21. Oh Santa Noche (O Holy Night)
    21: { tempo: 460, notes: [["E4",1.5],["E4",0.5],["E4",1],["G4",2],["G4",1],["A4",1.5],["A4",0.5],["F4",1],["A4",2],["C5",1],["G4",2],["E4",1],["D4",1],["C4",2],["E4",1.5],["F4",0.5],["G4",1],["F4",2],["D4",1],["C4",3]] },
    // 22. Claro de Luna · Caja Musical
    22: { tempo: 470, notes: [["E5",1.5],["C5",0.5],["A4",1],["C5",1],["E5",2],["D5",1.5],["B4",0.5],["G4",1],["B4",1],["D5",2],["C5",1.5],["A4",0.5],["F4",1],["A4",1],["C5",2],["B4",1],["G4",1],["E4",2],["A4",2]] },
    // 23. Danza del Hada de Azúcar (Cascanueces)
    23: { tempo: 320, notes: [["G5",0.5],["E5",0.5],["G5",1],["Fs5",1],["Ds5",1],["E5",1],["D5",0.5],["D5",0.5],["D5",1],["Cs5",0.5],["Cs5",0.5],["Cs5",1],["C5",0.5],["C5",0.5],["C5",1],["B4",0.5],["E5",0.5],["C5",0.5],["E5",0.5],["B4",2]] },
    // 24. Gran Final de Nochebuena
    24: { tempo: 390, notes: [["G4",1.5],["A4",0.5],["G4",1],["E4",2],["C5",1],["B4",1],["A4",1],["G4",2],["D5",1.5],["E5",0.5],["D5",1],["B4",2],["C5",1],["G4",1],["E4",1],["C4",2],["E4",1],["G4",1],["C5",2],["B4",1],["A4",1],["G4",1],["C5",3]] }
  };

  function getActiveSongDay() {
    if (state.activeModalDay) return state.activeModalDay;
    const clock = getCalendarClockStatus();
    if (clock.todayDay) return clock.todayDay;
    if (clock.maxUnlockedDay >= 1) return Math.min(clock.maxUnlockedDay, 24);
    return 1;
  }

  function getSongInfo(dayNum) {
    const safeDay = Math.min(24, Math.max(1, Number(dayNum) || 1));
    const cfg = CANCIONES[safeDay] || {};
    return {
      dia: safeDay,
      titulo: cfg.titulo || `Melodía del Día ${safeDay}`,
      archivo: (cfg.archivo || "").trim()
    };
  }

  const ambientMusic = {
    ctx: null,
    masterGain: null,
    timerId: null,
    usingFile: false,
    step: 0,
    activeDay: 1,

    ensureContextSync() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.28;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    },

    toggle() {
      if (state.musicPlaying) {
        this.stop();
        return;
      }
      // Desbloquea AudioContext de forma síncrona dentro del clic del usuario (crucial en celular)
      this.ensureContextSync();
      const targetDay = getActiveSongDay();
      this.playDay(targetDay, true);
    },

    playDay(dayNum, showNotice) {
      this.clearTimers();
      if (els.ambientAudioEl) {
        els.ambientAudioEl.pause();
        els.ambientAudioEl.currentTime = 0;
      }

      const info = getSongInfo(dayNum);
      this.activeDay = info.dia;
      state.currentSongDay = info.dia;
      this.step = 0;

      // Si el usuario configuró un MP3 real para este día, intentar reproducirlo
      if (info.archivo && els.ambientAudioEl) {
        this.usingFile = true;
        els.ambientAudioEl.src = info.archivo;
        els.ambientAudioEl.volume = 0.5;
        this.setPlayingUI(true, info);
        const playPromise = els.ambientAudioEl.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            // Si el MP3 aún no existe o falla, cae al sintetizador ya desbloqueado
            this.usingFile = false;
            this.startSynth(info, false);
          });
        }
        if (showNotice) showToast(`♪ Día ${info.dia} · ${info.titulo}`);
        return;
      }

      // Melodía integrada única para ese día (suena al instante)
      this.usingFile = false;
      this.startSynth(info, showNotice);
    },

    startSynth(info, showNotice) {
      if (!this.ensureContextSync() || !this.ctx) {
        showToast("Tu navegador no permite audio web.");
        return;
      }

      const song = DAILY_MELODIES[info.dia] || DAILY_MELODIES[1];
      const sequence = song.notes;
      const tempoMs = song.tempo || 400;

      const scheduleStep = () => {
        if (!state.musicPlaying || !this.ctx) return;
        const [noteName, beats] = sequence[this.step % sequence.length];
        this.step++;
        const freq = NOTE_FREQ[noteName] || 0;
        const durationSec = (beats * tempoMs) / 1000;

        if (freq > 0) {
          this.playCelestaNote(freq, durationSec, this.step % 4 === 1);
        }

        this.timerId = setTimeout(scheduleStep, beats * tempoMs);
      };

      this.setPlayingUI(true, info);
      if (showNotice) showToast(`♪ Día ${info.dia} · ${info.titulo}`);
      scheduleStep();
    },

    playCelestaNote(freq, durationSec, withBass) {
      const ctx = this.ctx;
      if (!ctx || !this.masterGain) return;
      const now = ctx.currentTime;
      const release = Math.max(0.45, Math.min(durationSec * 1.15, 1.6));

      // Voz principal (caja musical cálida)
      const osc = ctx.createOscillator();
      const oscShimmer = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const shimmerGain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      oscShimmer.type = "sine";
      oscShimmer.frequency.setValueAtTime(freq * 2, now);
      shimmerGain.gain.setValueAtTime(0.16, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.75, now + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + release);

      osc.connect(noteGain);
      oscShimmer.connect(shimmerGain);
      shimmerGain.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc.start(now);
      oscShimmer.start(now);
      osc.stop(now + release + 0.05);
      oscShimmer.stop(now + release + 0.05);

      // Acompañamiento suave una octava abajo en acentos
      if (withBass) {
        const bass = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bass.type = "sine";
        bass.frequency.setValueAtTime(freq / 2, now);

        bassGain.gain.setValueAtTime(0.0001, now);
        bassGain.gain.linearRampToValueAtTime(0.24, now + 0.03);
        bassGain.gain.exponentialRampToValueAtTime(0.0008, now + release * 1.1);

        bass.connect(bassGain);
        bassGain.connect(this.masterGain);
        bass.start(now);
        bass.stop(now + release * 1.15);
      }
    },

    clearTimers() {
      if (this.timerId) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
    },

    stop() {
      this.clearTimers();
      if (els.ambientAudioEl) {
        els.ambientAudioEl.pause();
      }
      this.setPlayingUI(false, getSongInfo(this.activeDay));
    },

    setPlayingUI(playing, info) {
      state.musicPlaying = playing;
      els.musicToggle.classList.toggle("is-playing", playing);
      els.musicToggle.setAttribute("aria-pressed", String(playing));
      const label = playing
        ? `Pausar música (Día ${info.dia}: ${info.titulo})`
        : `Reproducir música del día (${info.titulo})`;
      els.musicToggle.setAttribute("aria-label", label);
      els.musicToggle.setAttribute("title", label);
    }
  };

  /* ========================================================================
     8. PARTÍCULAS SUAVES DE NIEVE & CONFETI FESTIVO
     ======================================================================== */
  function initSnowfall() {
    const canvas = els.snowCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let width = 0;
    let height = 0;
    let flakes = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(85, Math.max(36, Math.floor(width / 18)));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.1 + 0.7,
        speedY: Math.random() * 0.55 + 0.25,
        drift: Math.random() * 0.45 + 0.15,
        phase: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.45 + 0.2
      }));
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speedY;
        f.phase += 0.012;
        f.x += Math.sin(f.phase) * f.drift;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 250, 252, ${f.opacity})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(tick);
  }

  let confettiPieces = [];
  let confettiRunning = false;

  function launchConfetti(count = 75) {
    const canvas = els.confettiCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#D4AF37", "#C85A32", "#FAF5EE", "#E9C46A", "#2D6A4F"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI) - Math.PI;
      const speed = Math.random() * 7 + 4;
      confettiPieces.push({
        x: width * (0.25 + Math.random() * 0.5),
        y: height * 0.52,
        vx: Math.cos(angle) * speed * (Math.random() * 1.3 + 0.4),
        vy: -Math.abs(Math.sin(angle) * speed) - Math.random() * 4,
        w: Math.random() * 8 + 5,
        h: Math.random() * 5 + 3,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        life: 1
      });
    }

    if (confettiRunning) return;
    confettiRunning = true;

    function animate() {
      ctx.clearRect(0, 0, width, height);
      confettiPieces = confettiPieces.filter((p) => p.life > 0.02 && p.y < height + 30);

      for (const p of confettiPieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22; // Gravedad
        p.vx *= 0.99;
        p.rot += p.vRot;
        p.life -= 0.0085;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (confettiPieces.length > 0) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, width, height);
        confettiRunning = false;
      }
    }

    requestAnimationFrame(animate);
  }

  /* ========================================================================
     9. MODO VISTA PREVIA PARA EL CREADOR (?preview=true o 5 clics en ✦)
     ======================================================================== */
  function initPreviewMode() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") === "true" || params.get("preview") === "1") {
      enablePreviewMode(false);
    }

    // Disparador oculto: 5 clics en la estrella del footer
    let tapCount = 0;
    let tapTimer = null;
    els.secretTrigger.addEventListener("click", () => {
      tapCount++;
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => { tapCount = 0; }, 1800);
      if (tapCount >= 5) {
        tapCount = 0;
        if (state.previewMode) {
          disablePreviewMode();
        } else {
          enablePreviewMode(true);
        }
      }
    });

    // Atajo de teclado Ctrl+Shift+P para el creador
    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        if (state.previewMode) disablePreviewMode();
        else enablePreviewMode(true);
      }
    });

    els.previewDaySelect.addEventListener("change", () => {
      state.previewSimulatedDay = els.previewDaySelect.value;
      renderAll();
      if (state.musicPlaying) {
        ambientMusic.playDay(getActiveSongDay(), true);
      }
    });

    els.previewOpenAll.addEventListener("click", () => {
      state.previewSimulatedDay = "all";
      els.previewDaySelect.value = "all";
      state.openedDays = DIAS.map((d) => d.dia);
      saveState();
      renderAll();
      showToast("Vista previa: las 24 puertas fueron marcadas como abiertas.");
    });

    els.previewReset.addEventListener("click", () => {
      state.openedDays = [];
      state.redeemedVouchers = {};
      state.quizResult = null;
      state.customWishes = [];
      state.finaleClueRevealed = false;
      saveState();
      renderAll();
      showToast("Estado reiniciado a cero.");
    });

    els.previewExit.addEventListener("click", () => {
      disablePreviewMode();
    });
  }

  function enablePreviewMode(notify) {
    state.previewMode = true;
    els.previewBar.classList.remove("hidden");
    els.previewDaySelect.value = state.previewSimulatedDay;
    renderAll();
    if (notify) {
      showToast("Modo Vista Previa activado · Puedes probar todos los días.");
    }
  }

  function disablePreviewMode() {
    state.previewMode = false;
    els.previewBar.classList.add("hidden");
    // Quitar parámetro preview de la URL sin recargar si existía
    if (window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      if (url.searchParams.has("preview")) {
        url.searchParams.delete("preview");
        window.history.replaceState({}, "", url.toString());
      }
    }
    renderAll();
    showToast("Vista previa desactivada · Modo fecha real activo.");
  }

  /* ========================================================================
     10. UTILIDADES Y EVENTOS GLOBALES
     ======================================================================== */
  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("is-leaving");
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  function formatTimestamp(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString("es-PE", {
        day: "2-digit",
        month: "long",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (_) {
      return iso;
    }
  }

  function formatAudioTime(sec) {
    if (!Number.isFinite(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  function buildPolaroidFallbackSvg() {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#13203A"/>
            <stop offset="100%" stop-color="#0E221B"/>
          </linearGradient>
        </defs>
        <rect width="600" height="450" fill="url(#bg)"/>
        <circle cx="110" cy="90" r="2" fill="#E5C96B" opacity="0.8"/>
        <circle cx="490" cy="70" r="2.5" fill="#FAF5EE" opacity="0.7"/>
        <circle cx="430" cy="140" r="1.5" fill="#E5C96B" opacity="0.9"/>
        <circle cx="170" cy="150" r="1.5" fill="#FAF5EE" opacity="0.6"/>
        <path d="M300 265 C300 265 215 210 215 155 C215 123 240 102 268 102 C285 102 296 112 300 123 C304 112 315 102 332 102 C360 102 385 123 385 155 C385 210 300 265 300 265 Z" fill="#C85A32" opacity="0.9"/>
        <text x="300" y="330" text-anchor="middle" fill="#FAF5EE" font-family="Georgia, serif" font-size="24" font-style="italic">Nuestra foto favorita aquí</text>
        <text x="300" y="362" text-anchor="middle" fill="#D4AF37" font-family="sans-serif" font-size="14">Coloca tu imagen en assets/fotos/dia6.jpg</text>
      </svg>
    `.trim();
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function applyConfig() {
    if (CONFIG.edicion) els.brandEdition.textContent = CONFIG.edicion;
    if (CONFIG.eyebrow) els.heroEyebrow.textContent = CONFIG.eyebrow;
    if (CONFIG.titulo) {
      els.heroTitle.textContent = CONFIG.titulo;
      document.title = CONFIG.nombreCorto
        ? `${CONFIG.titulo}, ${CONFIG.nombreCorto} · Calendario de Adviento`
        : `${CONFIG.titulo} · Calendario de Adviento`;
    }
    if (CONFIG.subtitulo) els.heroSubtitle.textContent = CONFIG.subtitulo;
  }

  function renderAll() {
    updateStatusBanner();
    updateCountdown();
    renderGrid();
    renderChest();
  }

  function bindGlobalEvents() {
    // Botón música del día (solo ícono)
    els.musicToggle.addEventListener("click", () => ambientMusic.toggle());

    // Filtros del baúl de recuerdos
    els.filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.chestFilter = chip.dataset.filter;
        els.filterChips.forEach((c) => {
          const active = c === chip;
          c.classList.toggle("is-active", active);
          c.setAttribute("aria-selected", String(active));
        });
        renderChest();
      });
    });

    // Modal: cerrar y navegar
    els.modalClose.addEventListener("click", closeModal);
    els.modal.addEventListener("click", (e) => {
      if (e.target === els.modal) closeModal();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.modal.classList.contains("hidden")) {
        closeModal();
      }
    });

    els.modalPrevBtn.addEventListener("click", () => {
      const target = parseInt(els.modalPrevBtn.dataset.target, 10);
      if (target) openModal(target);
    });
    els.modalNextBtn.addEventListener("click", () => {
      const target = parseInt(els.modalNextBtn.dataset.target, 10);
      if (target) openModal(target);
    });
  }

  /* ========================================================================
     INICIALIZACIÓN
     ======================================================================== */
  function init() {
    loadState();
    applyConfig();
    bindGlobalEvents();
    initPreviewMode();
    renderAll();
    initSnowfall();
    syncNetworkTime();
    setInterval(updateCountdown, 1000);
  }

  init();
})();
