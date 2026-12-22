// ============================================================
// COOLAROO KEMET EGYPT — Bilingual EN/AR, Swatch Chart, Gallery & WhatsApp Inquiry
// (NO Pricing Returned — Name, Location, Area, Selected Color Only)
// ============================================================

(function () {
  const DATA = window.KEMET_DATA;
  const STATE_KEY = 'coolaroo_kemet_state_v3';
  const LANG_KEY = 'coolaroo_kemet_lang_v3';

  function formatNumber(n) {
    if (!isFinite(n)) return '0';
    const rounded = Math.round(n * 100) / 100;
    return rounded.toLocaleString('en-US', { maximumFractionDigits: 2 });
  }

  function getLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'ar' || saved === 'en') return saved;
    } catch (_) {}
    return 'en';
  }

  function setLang(lang) {
    const next = lang === 'ar' ? 'ar' : 'en';
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch (_) {}
    applyLanguage(next);
  }

  function loadState() {
    let saved = { colorId: 'coolaroo-blue', area: 50 };
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') saved = { ...saved, ...parsed };
      }
    } catch (_) {}

    const params = new URLSearchParams(window.location.search);
    const qColor = params.get('color');
    const qArea = params.get('area');
    if (qColor && DATA.colors.some((c) => c.id === qColor)) saved.colorId = qColor;
    if (qArea && parseFloat(qArea) > 0) saved.area = parseFloat(qArea);
    return saved;
  }

  function saveState(patch) {
    const next = { ...loadState(), ...patch };
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(next));
    } catch (_) {}
    return next;
  }

  function getColorById(id) {
    return DATA.colors.find((c) => c.id === id) || DATA.colors[0];
  }

  function applyLanguage(lang) {
    const dict = DATA.i18n[lang] || DATA.i18n.en;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
    });

    document.querySelectorAll('[data-brand-sub]').forEach((el) => {
      el.textContent = lang === 'ar' ? 'كولارو كيميت مصر' : 'KEMET EGYPT';
    });

    const state = loadState();
    initFabricSimulator(lang);
    initColorsCatalog(lang);
    populateColorSelects(lang, state.colorId);
    updateAllColorDisplays(state.colorId, lang);
    updateHeroSlideCaption(lang);
    updateAllSummaries(lang);
  }

  function initNavigation() {
    const header = document.querySelector('.site-header');
    if (header) {
      const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    const openBtn = document.getElementById('mobileMenuOpen');
    const drawer = document.getElementById('mobileDrawer');
    const closeBtn = document.getElementById('mobileMenuClose');
    if (openBtn && drawer) {
      openBtn.addEventListener('click', () => drawer.classList.add('open'));
      if (closeBtn) closeBtn.addEventListener('click', () => drawer.classList.remove('open'));
      drawer.addEventListener('click', (e) => {
        if (e.target === drawer) drawer.classList.remove('open');
      });
    }

    document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLang(getLang() === 'en' ? 'ar' : 'en');
      });
    });
  }

  let activeHeroSlideId = 'conical';
  function updateHeroSlideCaption(lang) {
    const item = DATA.heroGallery.find((g) => g.id === activeHeroSlideId) || DATA.heroGallery[0];
    const mainTitle = document.getElementById('heroMainFabricTitle');
    const mainSub = document.getElementById('heroMainFabricSub');
    if (mainTitle) mainTitle.textContent = lang === 'ar' ? item.titleAr : item.titleEn;
    if (mainSub) mainSub.textContent = lang === 'ar' ? item.subAr : item.subEn;
  }

  function initHeroGallery() {
    const mainImg = document.getElementById('heroMainFabricImg');
    const thumbs = document.querySelectorAll('[data-hero-slide]');
    if (!mainImg || !thumbs.length) return;

    thumbs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const slideId = btn.getAttribute('data-hero-slide');
        const item = DATA.heroGallery.find((g) => g.id === slideId);
        if (!item) return;
        activeHeroSlideId = slideId;
        const lang = getLang();
        mainImg.src = item.src;
        mainImg.alt = lang === 'ar' ? item.titleAr : item.titleEn;
        updateHeroSlideCaption(lang);
        thumbs.forEach((t) => t.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }

  function initGalleryFilters() {
    const filterBtns = document.querySelectorAll('[data-gal-filter]');
    const cards = document.querySelectorAll('[data-gal-cat]');
    if (!filterBtns.length || !cards.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-gal-filter');
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        cards.forEach((c) => {
          const show = cat === 'all' || c.getAttribute('data-gal-cat') === cat;
          c.style.display = show ? '' : 'none';
        });
      });
    });
  }

  function updateAllColorDisplays(colorId, langOverride) {
    const lang = langOverride || getLang();
    const color = getColorById(colorId);
    const primaryName = lang === 'ar' ? color.nameAr : color.nameEn;
    const secondaryName = lang === 'ar' ? color.nameEn : color.nameAr;
    const uvLabel = lang === 'ar' ? `حجب UV ${color.uv}` : `UV Block ${color.uv}`;
    const heatLabel = lang === 'ar' ? `خفض الحرارة ${color.heatDropAr}` : `Heat Drop ${color.heatDropEn}`;
    const recLabel = lang === 'ar' ? color.recommendedAr : color.recommendedEn;

    document.querySelectorAll('[data-live-fabric-stage]').forEach((stage) => {
      stage.style.setProperty('--active-fabric', color.hex);
    });
    document.querySelectorAll('[data-active-color-name]').forEach((el) => {
      el.textContent = primaryName;
    });
    document.querySelectorAll('[data-active-color-secondary]').forEach((el) => {
      el.textContent = secondaryName;
    });
    document.querySelectorAll('[data-active-color-uv]').forEach((el) => {
      el.textContent = uvLabel;
    });
    document.querySelectorAll('[data-active-color-heat]').forEach((el) => {
      el.textContent = heatLabel;
    });
    document.querySelectorAll('[data-active-color-rec]').forEach((el) => {
      el.textContent = recLabel;
    });
    document.querySelectorAll('[data-active-color-swatch]').forEach((el) => {
      el.style.backgroundColor = color.hex;
    });
    document.querySelectorAll('[data-order-color-link]').forEach((link) => {
      const state = loadState();
      link.href = 'order.html?color=' + encodeURIComponent(color.id) + '&area=' + encodeURIComponent(state.area || 50);
    });

    document.querySelectorAll('[data-color-id]').forEach((btn) => {
      const match = btn.getAttribute('data-color-id') === color.id;
      btn.classList.toggle('selected', match);
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });

    document.querySelectorAll('[data-calc-color-select]').forEach((sel) => {
      if (sel.value !== color.id) sel.value = color.id;
    });
  }

  function renderSwatchGrid(container, colors, lang) {
    if (!container) return;
    const state = loadState();
    container.innerHTML = colors
      .map((c) => {
        const label = lang === 'ar' ? c.nameAr : c.nameEn;
        return `
      <button type="button"
        class="swatch-btn ${c.id === state.colorId ? 'selected' : ''}"
        data-color-id="${c.id}"
        aria-label="${label}"
        aria-pressed="${c.id === state.colorId ? 'true' : 'false'}">
        <span class="swatch-check">✓</span>
        <span class="swatch-chip" style="background-color: ${c.hex};"></span>
        <span class="swatch-name">${label}</span>
      </button>`;
      })
      .join('');

    container.querySelectorAll('[data-color-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-color-id');
        saveState({ colorId: id });
        updateAllColorDisplays(id);
      });
    });
  }

  function initFabricSimulator(langOverride) {
    const lang = langOverride || getLang();
    document.querySelectorAll('[data-swatch-grid]').forEach((grid) => {
      renderSwatchGrid(grid, DATA.colors, lang);
    });

    const dict = DATA.i18n[lang] || DATA.i18n.en;
    document.querySelectorAll('[data-zoom-weave]').forEach((btn) => {
      const stage = btn.closest('[data-live-fabric-stage]');
      btn.textContent = stage && stage.classList.contains('zoomed') ? dict.simZoomOut : dict.simZoomIn;
      if (!btn.dataset.boundZoom) {
        btn.dataset.boundZoom = '1';
        btn.addEventListener('click', () => {
          const curLang = getLang();
          const curDict = DATA.i18n[curLang] || DATA.i18n.en;
          const st = btn.closest('[data-live-fabric-stage]');
          if (!st) return;
          const zoomed = st.classList.toggle('zoomed');
          btn.textContent = zoomed ? curDict.simZoomOut : curDict.simZoomIn;
        });
      }
    });
  }

  let activeColorFilter = 'all';
  function initColorsCatalog(langOverride) {
    const catalogEl = document.getElementById('fullColorCatalog');
    if (!catalogEl) return;
    const lang = langOverride || getLang();

    const filterBtns = document.querySelectorAll('[data-color-filter]');
    filterBtns.forEach((btn) => {
      if (!btn.dataset.boundFilter) {
        btn.dataset.boundFilter = '1';
        btn.addEventListener('click', () => {
          activeColorFilter = btn.getAttribute('data-color-filter');
          filterBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          initColorsCatalog(getLang());
        });
      }
    });

    const state = loadState();
    const filtered =
      activeColorFilter === 'all'
        ? DATA.colors
        : DATA.colors.filter((c) => c.category === activeColorFilter);

    catalogEl.innerHTML = filtered
      .map((c) => {
        const primary = lang === 'ar' ? c.nameAr : c.nameEn;
        const secondary = lang === 'ar' ? c.nameEn : c.nameAr;
        const rec = lang === 'ar' ? c.recommendedAr : c.recommendedEn;
        const uvTxt = lang === 'ar' ? `حجب UV ${c.uv}` : `UV ${c.uv}`;
        const btnTxt = lang === 'ar' ? 'اطلب هذا اللون' : 'Request Color';
        return `
      <article class="color-detail-card ${c.id === state.colorId ? 'selected' : ''}"
        data-color-id="${c.id}"
        tabindex="0"
        role="button"
        aria-label="${primary}">
        <div class="color-detail-swatch" style="background-color: ${c.hex};">
          <span class="color-detail-uv">${uvTxt}</span>
        </div>
        <div class="color-detail-body">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <h4>${primary}</h4>
            <span style="font-size:0.76rem;color:var(--steel-muted);">${secondary}</span>
          </div>
          <small>${rec}</small>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:10px;border-top:1px solid var(--border-steel);">
            <span style="font-size:0.78rem;font-weight:700;color:var(--brand-blue-dark);">HDPE 340+ GSM</span>
            <a href="order.html?color=${encodeURIComponent(c.id)}" class="btn btn-primary btn-sm" onclick="event.stopPropagation();">${btnTxt}</a>
          </div>
        </div>
      </article>`;
      })
      .join('');

    catalogEl.querySelectorAll('[data-color-id]').forEach((card) => {
      const selectCard = () => {
        const id = card.getAttribute('data-color-id');
        saveState({ colorId: id });
        updateAllColorDisplays(id);
        const stage = document.querySelector('[data-live-fabric-stage]');
        if (stage && window.innerWidth < 960) {
          stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      };
      card.addEventListener('click', selectCard);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectCard();
        }
      });
    });
  }

  function populateColorSelects(lang, selectedId) {
    document.querySelectorAll('[data-calc-color-select]').forEach((sel) => {
      sel.innerHTML = DATA.colors
        .map((c) => {
          const title = lang === 'ar' ? `${c.nameAr} (${c.nameEn})` : `${c.nameEn} (${c.nameAr})`;
          return `<option value="${c.id}">${title} — UV ${c.uv}</option>`;
        })
        .join('');
      sel.value = selectedId;
    });
  }

  function updateAllSummaries(langOverride) {
    const lang = langOverride || getLang();
    const unit = lang === 'ar' ? 'م²' : 'm²';
    const dash = '—';

    document.querySelectorAll('[data-kemet-inquiry]').forEach((form) => {
      const shell = form.closest('.inquiry-shell') || document;
      const areaInput = form.querySelector('[data-field="area"]');
      const nameInput = form.querySelector('[data-field="name"]');
      const locInput = form.querySelector('[data-field="location"]');

      const rawArea = parseFloat(areaInput ? areaInput.value : 0);
      const area = rawArea > 0 ? rawArea : 0;

      const sumAreaEl = shell.querySelector('[data-summary-area]');
      const sumAreaBigEl = shell.querySelector('[data-summary-area-big]');
      const sumNameEl = shell.querySelector('[data-summary-name]');
      const sumLocEl = shell.querySelector('[data-summary-location]');

      if (sumAreaEl) sumAreaEl.textContent = `${formatNumber(area)} ${unit}`;
      if (sumAreaBigEl) sumAreaBigEl.textContent = `${formatNumber(area)} ${unit}`;
      if (sumNameEl) sumNameEl.textContent = (nameInput && nameInput.value.trim()) || dash;
      if (sumLocEl) sumLocEl.textContent = (locInput && locInput.value.trim()) || dash;

      form.querySelectorAll('[data-area-preset]').forEach((chip) => {
        const v = parseFloat(chip.getAttribute('data-area-preset'));
        chip.classList.toggle('active', Math.abs(v - area) < 0.01);
      });
    });
  }

  function initInquiryForms() {
    const forms = document.querySelectorAll('[data-kemet-inquiry]');
    if (!forms.length) return;

    const modal = document.getElementById('waOrderModal');
    const modalPreview = document.getElementById('waModalPreview');
    const modalDirectLink = document.getElementById('waModalDirectLink');
    const modalCopyBtn = document.getElementById('waModalCopyBtn');
    const modalCloseBtn = document.getElementById('waModalCloseBtn');

    if (modal && modalCloseBtn) {
      modalCloseBtn.addEventListener('click', () => modal.classList.remove('open'));
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });
    }

    if (modalCopyBtn && modalPreview) {
      modalCopyBtn.addEventListener('click', async () => {
        const lang = getLang();
        const dict = DATA.i18n[lang] || DATA.i18n.en;
        try {
          await navigator.clipboard.writeText(modalPreview.textContent);
          modalCopyBtn.textContent = dict.modalCopiedBtn;
          setTimeout(() => {
            modalCopyBtn.textContent = dict.modalCopyBtn;
          }, 2200);
        } catch (_) {}
      });
    }

    forms.forEach((form) => {
      const state = loadState();
      const nameInput = form.querySelector('[data-field="name"]');
      const areaInput = form.querySelector('[data-field="area"]');
      const locationInput = form.querySelector('[data-field="location"]');
      const notesInput = form.querySelector('[data-field="notes"]');
      const colorSelect = form.querySelector('[data-calc-color-select]');

      const dimToggle = form.querySelector('[data-dim-toggle]');
      const dimBox = form.querySelector('[data-dim-box]');
      const dimLength = form.querySelector('[data-dim-length]');
      const dimWidth = form.querySelector('[data-dim-width]');

      if (colorSelect) {
        colorSelect.addEventListener('change', () => {
          saveState({ colorId: colorSelect.value });
          updateAllColorDisplays(colorSelect.value);
        });
      }

      if (areaInput && state.area) areaInput.value = state.area;

      function clearError(input) {
        if (!input) return;
        input.classList.remove('is-invalid');
        const err = input.closest('.field-group')?.querySelector('.field-error');
        if (err) err.classList.remove('visible');
      }

      function showError(input) {
        if (!input) return;
        input.classList.add('is-invalid');
        const err = input.closest('.field-group')?.querySelector('.field-error');
        if (err) err.classList.add('visible');
      }

      if (areaInput) {
        areaInput.addEventListener('input', () => {
          clearError(areaInput);
          const v = parseFloat(areaInput.value);
          if (v > 0) saveState({ area: v });
          updateAllSummaries();
        });
      }

      [nameInput, locationInput].forEach((inp) => {
        if (inp) {
          inp.addEventListener('input', () => {
            clearError(inp);
            updateAllSummaries();
          });
        }
      });

      form.querySelectorAll('[data-area-preset]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const val = parseFloat(chip.getAttribute('data-area-preset'));
          if (areaInput) {
            areaInput.value = val;
            clearError(areaInput);
            saveState({ area: val });
            updateAllSummaries();
          }
        });
      });

      if (dimToggle && dimBox) {
        dimToggle.addEventListener('click', () => dimBox.classList.toggle('open'));
      }

      if (dimLength && dimWidth && areaInput) {
        const calcDim = () => {
          const l = parseFloat(dimLength.value);
          const w = parseFloat(dimWidth.value);
          if (l > 0 && w > 0) {
            const val = Math.round(l * w * 100) / 100;
            areaInput.value = val;
            clearError(areaInput);
            saveState({ area: val });
            updateAllSummaries();
          }
        };
        dimLength.addEventListener('input', calcDim);
        dimWidth.addEventListener('input', calcDim);
      }

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const lang = getLang();
        const nameVal = nameInput ? nameInput.value.trim() : '';
        const areaVal = areaInput ? parseFloat(areaInput.value) : 0;
        const locVal = locationInput ? locationInput.value.trim() : '';
        const notesVal = notesInput ? notesInput.value.trim() : '';
        const activeState = loadState();
        const chosenColor = getColorById(colorSelect ? colorSelect.value : activeState.colorId);

        let firstInvalid = null;
        if (nameVal.length < 2) {
          showError(nameInput);
          firstInvalid = firstInvalid || nameInput;
        }
        if (locVal.length < 2) {
          showError(locationInput);
          firstInvalid = firstInvalid || locationInput;
        }
        if (!(areaVal > 0)) {
          showError(areaInput);
          firstInvalid = firstInvalid || areaInput;
        }

        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        let lines;
        if (lang === 'ar') {
          lines = [
            'السلام عليكم، طلب خامة HDPE من شركة coolaroo kemet egypt:',
            '',
            `• الاسم: ${nameVal}`,
            `• المكان: ${locVal}`,
            `• المساحة المطلوبة: ${formatNumber(areaVal)} م²`,
            `• اللون المختار: ${chosenColor.nameAr} (${chosenColor.nameEn})`
          ];
          if (notesVal) lines.push(`• ملاحظات: ${notesVal}`);
        } else {
          lines = [
            'Hello coolaroo kemet egypt, I would like to request HDPE Shade Fabric:',
            '',
            `• Name: ${nameVal}`,
            `• Location: ${locVal}`,
            `• Area: ${formatNumber(areaVal)} m²`,
            `• Selected Color: ${chosenColor.nameEn} (${chosenColor.nameAr})`
          ];
          if (notesVal) lines.push(`• Notes: ${notesVal}`);
        }

        const msgText = lines.join('\n');
        const waUrl = `https://wa.me/${DATA.brand.whatsappIntl}?text=${encodeURIComponent(msgText)}`;

        window.open(waUrl, '_blank', 'noopener,noreferrer');

        if (modal && modalPreview && modalDirectLink) {
          modalPreview.textContent = msgText;
          modalDirectLink.href = waUrl;
          modal.classList.add('open');
        }
      });
    });
  }

  function initFaq() {
    document.querySelectorAll('.faq-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        if (!item) return;
        const isOpen = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const lang = getLang();
    initNavigation();
    initHeroGallery();
    initGalleryFilters();
    initInquiryForms();
    initFaq();
    applyLanguage(lang);
  });
})();
