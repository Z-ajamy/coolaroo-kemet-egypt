// ============================================================
// COOLAROO® — SHADOW FABRIC BY KEMET
// Bilingual EN/AR (Default EN), 22 Colors & SKUs, Std/FR Grade,
// Datasheet Tabs, SunBond® Swatches & WhatsApp Inquiry
// ============================================================

(function () {
  const DATA = window.KEMET_DATA;
  const STATE_KEY = 'coolaroo_kemet_state_v7';
  const LANG_KEY = 'coolaroo_kemet_lang_v4';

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
    let saved = { colorId: 'aquatic-blue', area: '', supplyType: 'cut', grade: 'std' };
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
    const qGrade = params.get('grade');
    if (qColor && DATA.colors.some((c) => c.id === qColor)) saved.colorId = qColor;
    if (qArea && parseFloat(qArea) > 0) saved.area = parseFloat(qArea);
    if (qGrade === 'fr' || qGrade === 'std') saved.grade = qGrade;
    if (!DATA.colors.some((c) => c.id === saved.colorId)) saved.colorId = DATA.colors[0].id;
    if (saved.supplyType !== 'rolls' && saved.supplyType !== 'cut') saved.supplyType = 'cut';
    if (saved.grade !== 'fr' && saved.grade !== 'std') saved.grade = 'std';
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

    const state = loadState();
    initFabricSimulator(lang);
    initColorsCatalog(lang);
    initSunbondSwatches(lang);
    populateColorSelects(lang, state.colorId);
    updateAllColorDisplays(state.colorId, lang);
    updateSupplyTypeDisplays(state.supplyType, lang);
    updateGradeDisplays(state.grade, lang);
    updateAllSummaries(lang);
  }

  function initNavigation() {
    const header = document.querySelector('.site-header');
    const hasHero = !!document.querySelector('.hero-architectural');
    const syncChromeOnScroll = () => {
      if (header) header.classList.toggle('scrolled', window.scrollY > 18);
      document.body.classList.toggle('hero-top', hasHero && window.scrollY <= 180);
    };
    window.addEventListener('scroll', syncChromeOnScroll, { passive: true });
    syncChromeOnScroll();

    const openBtn = document.getElementById('mobileMenuOpen');
    const drawer = document.getElementById('mobileDrawer');
    const closeBtn = document.getElementById('mobileMenuClose');
    if (openBtn && drawer) {
      openBtn.addEventListener('click', () => drawer.classList.add('open'));
      if (closeBtn) closeBtn.addEventListener('click', () => drawer.classList.remove('open'));
      drawer.addEventListener('click', (e) => {
        if (e.target === drawer) drawer.classList.remove('open');
      });
      drawer.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => drawer.classList.remove('open'));
      });
    }

    document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLang(getLang() === 'en' ? 'ar' : 'en');
      });
    });
  }

  function initHeroGallery() {
    const mainImg = document.getElementById('heroMainFabricImg');
    const sceneBtns = document.querySelectorAll('[data-hero-slide]');
    if (!mainImg || !sceneBtns.length) return;

    sceneBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const slideId = btn.getAttribute('data-hero-slide');
        const item = DATA.heroGallery.find((g) => g.id === slideId);
        if (!item) return;
        const lang = getLang();
        mainImg.style.opacity = '0.35';
        setTimeout(() => {
          mainImg.src = item.src;
          mainImg.alt = lang === 'ar' ? item.titleAr : item.titleEn;
          mainImg.style.opacity = '1';
        }, 120);
        sceneBtns.forEach((t) => t.classList.remove('active'));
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

  function initDatasheetTabs() {
    document.querySelectorAll('[data-ds-tabs]').forEach((group) => {
      const btns = group.querySelectorAll('[data-ds-tab]');
      const container = group.closest('section') || document;
      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-ds-tab');
          btns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          container.querySelectorAll('[data-ds-panel]').forEach((panel) => {
            panel.classList.toggle('active', panel.getAttribute('data-ds-panel') === target);
          });
        });
      });
    });
  }

  function initSunbondSwatches(langOverride) {
    const lang = langOverride || getLang();
    const list = DATA.sunbondColors || [];
    document.querySelectorAll('[data-sunbond-colors]').forEach((el) => {
      el.innerHTML = list
        .map((s) => {
          const name = lang === 'ar' ? s.nameAr : s.nameEn;
          return `
            <div class="sunbond-spool-chip">
              <span class="sunbond-spool-dot" style="background-color:${s.hex};"></span>
              <div>
                <div style="color:var(--steel-navy);line-height:1.15;">${name}</div>
                <div class="num-latin" style="font-size:0.7rem;color:var(--steel-muted);font-weight:800;">${s.code}</div>
              </div>
            </div>`;
        })
        .join('');
    });
  }

  function updateAllColorDisplays(colorId, langOverride) {
    const lang = langOverride || getLang();
    const color = getColorById(colorId);
    const primaryName = lang === 'ar' ? color.nameAr : color.nameEn;
    const secondaryName = lang === 'ar' ? color.nameEn : color.nameAr;
    const uvLabel = lang === 'ar' ? `حماية UV ${color.uv}` : `UV Block ${color.uv}`;
    const heatLabel = lang === 'ar' ? `تبريد ${color.heatDropAr}` : `Heat Drop ${color.heatDropEn}`;
    const recLabel = lang === 'ar' ? color.recommendedAr : color.recommendedEn;
    const skuLabel = `Std: ${color.codeStd} | FR: ${color.codeFr}`;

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
    document.querySelectorAll('[data-active-color-sku]').forEach((el) => {
      el.textContent = skuLabel;
    });
    document.querySelectorAll('[data-active-color-swatch]').forEach((el) => {
      el.style.backgroundColor = color.hex;
    });
    document.querySelectorAll('[data-order-color-link]').forEach((link) => {
      const state = loadState();
      const areaQ = state.area && parseFloat(state.area) > 0 ? '&area=' + encodeURIComponent(state.area) : '';
      link.href = 'order.html?color=' + encodeURIComponent(color.id) + areaQ;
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

  function updateSupplyTypeDisplays(supplyType, langOverride) {
    const lang = langOverride || getLang();
    const dict = DATA.i18n[lang] || DATA.i18n.en;
    const type = supplyType === 'rolls' ? 'rolls' : 'cut';
    const label = type === 'rolls' ? dict.supplyRolls : dict.supplyCut;

    document.querySelectorAll('[data-supply-type]').forEach((btn) => {
      const match = btn.getAttribute('data-supply-type') === type;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });

    document.querySelectorAll('[data-summary-supply]').forEach((el) => {
      el.textContent = label;
    });
  }

  function updateGradeDisplays(grade, langOverride) {
    const lang = langOverride || getLang();
    const dict = DATA.i18n[lang] || DATA.i18n.en;
    const val = grade === 'fr' ? 'fr' : 'std';
    const label = val === 'fr' ? dict.gradeFrBtn : dict.gradeStdBtn;

    document.querySelectorAll('[data-fabric-grade]').forEach((btn) => {
      const match = btn.getAttribute('data-fabric-grade') === val;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });

    document.querySelectorAll('[data-summary-grade]').forEach((el) => {
      el.textContent = label;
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
        <span class="swatch-sku-tag num-latin">${c.codeStd}</span>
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
        const uvTxt = lang === 'ar' ? `UV ${c.uv}` : `UV ${c.uv}`;
        const btnTxt = lang === 'ar' ? 'اطلب اللون' : 'Request';
        return `
      <article class="color-detail-card ${c.id === state.colorId ? 'selected' : ''}"
        data-color-id="${c.id}"
        tabindex="0"
        role="button"
        aria-label="${primary}">
        <div class="color-detail-swatch" style="background-color: ${c.hex};">
          <span class="color-detail-uv num-latin">${uvTxt}</span>
        </div>
        <div class="color-detail-body">
          <div>
            <h4>${primary}</h4>
            <span style="font-size:0.72rem;color:var(--steel-muted);display:block;">${secondary}</span>
          </div>
          <div class="color-sku-row">
            <span class="sku-badge num-latin">Std: ${c.codeStd}</span>
            <span class="sku-badge sku-fr num-latin">FR: ${c.codeFr}</span>
          </div>
          <small>${rec}</small>
          <div style="display:flex;align-items:center;justify-content:flex-end;margin-top:auto;padding-top:8px;border-top:1px solid var(--border-steel);">
            <a href="order.html?color=${encodeURIComponent(c.id)}" class="btn btn-primary btn-sm" style="padding:6px 12px;font-size:0.75rem;" onclick="event.stopPropagation();">${btnTxt}</a>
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
          const title = lang === 'ar' ? `${c.nameAr} — ${c.nameEn}` : `${c.nameEn} (${c.nameAr})`;
          return `<option value="${c.id}">${title} — Std ${c.codeStd} / FR ${c.codeFr}</option>`;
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
      const areaTxt = area > 0 ? `${formatNumber(area)} ${unit}` : dash;

      const sumAreaEl = shell.querySelector('[data-summary-area]');
      const sumAreaBigEl = shell.querySelector('[data-summary-area-big]');
      const sumNameEl = shell.querySelector('[data-summary-name]');
      const sumLocEl = shell.querySelector('[data-summary-location]');

      if (sumAreaEl) sumAreaEl.textContent = areaTxt;
      if (sumAreaBigEl) sumAreaBigEl.textContent = areaTxt;
      if (sumNameEl) sumNameEl.textContent = (nameInput && nameInput.value.trim()) || dash;
      if (sumLocEl) sumLocEl.textContent = (locInput && locInput.value.trim()) || dash;

      form.querySelectorAll('[data-area-preset]').forEach((chip) => {
        const v = parseFloat(chip.getAttribute('data-area-preset'));
        chip.classList.toggle('active', area > 0 && Math.abs(v - area) < 0.01);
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

    document.querySelectorAll('[data-supply-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-supply-type') === 'rolls' ? 'rolls' : 'cut';
        saveState({ supplyType: type });
        updateSupplyTypeDisplays(type);
      });
    });

    document.querySelectorAll('[data-fabric-grade]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const grade = btn.getAttribute('data-fabric-grade') === 'fr' ? 'fr' : 'std';
        saveState({ grade });
        updateGradeDisplays(grade);
      });
    });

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

      if (areaInput) {
        areaInput.value = state.area && parseFloat(state.area) > 0 ? state.area : '';
        areaInput.addEventListener('input', () => {
          const v = parseFloat(areaInput.value);
          saveState({ area: v > 0 ? v : '' });
          updateAllSummaries();
        });
      }

      [nameInput, locationInput].forEach((inp) => {
        if (inp) {
          inp.addEventListener('input', () => {
            updateAllSummaries();
          });
        }
      });

      form.querySelectorAll('[data-area-preset]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const val = parseFloat(chip.getAttribute('data-area-preset'));
          if (areaInput) {
            areaInput.value = val;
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
        const dict = DATA.i18n[lang] || DATA.i18n.en;
        const nameVal = nameInput ? nameInput.value.trim() : '';
        const areaVal = areaInput ? parseFloat(areaInput.value) : 0;
        const locVal = locationInput ? locationInput.value.trim() : '';
        const notesVal = notesInput ? notesInput.value.trim() : '';
        const activeState = loadState();
        const chosenColor = getColorById(colorSelect ? colorSelect.value : activeState.colorId);
        const supplyLabel = activeState.supplyType === 'rolls' ? dict.supplyRolls : dict.supplyCut;
        const isFr = activeState.grade === 'fr';
        const gradeLabel = isFr ? dict.gradeFrBtn : dict.gradeStdBtn;
        const activeSku = isFr ? chosenColor.codeFr : chosenColor.codeStd;

        let lines;
        if (lang === 'ar') {
          lines = ['السلام عليكم، طلب عرض سعر / خامة من Coolaroo Kemet Egypt:'];
          lines.push(`• الفئة: ${gradeLabel}`);
          lines.push(`• نظام التوريد: ${supplyLabel}`);
          lines.push(`• اللون المختار: ${chosenColor.nameAr} (${chosenColor.nameEn}) — كود: ${activeSku}`);
          if (nameVal) lines.push(`• الاسم: ${nameVal}`);
          if (locVal) lines.push(`• الموقع: ${locVal}`);
          if (areaVal > 0) lines.push(`• المساحة المطلوبة: ${formatNumber(areaVal)} م²`);
          if (notesVal) lines.push(`• ملاحظات: ${notesVal}`);
        } else {
          lines = ['Hello Coolaroo Kemet Egypt, I would like to request HDPE Shade Cloth:'];
          lines.push(`• Grade: ${gradeLabel}`);
          lines.push(`• Supply Format: ${supplyLabel}`);
          lines.push(`• Selected Color: ${chosenColor.nameEn} (${chosenColor.nameAr}) — SKU: ${activeSku}`);
          if (nameVal) lines.push(`• Name: ${nameVal}`);
          if (locVal) lines.push(`• Location: ${locVal}`);
          if (areaVal > 0) lines.push(`• Area: ${formatNumber(areaVal)} m²`);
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
    initDatasheetTabs();
    initInquiryForms();
    initFaq();
    applyLanguage(lang);
  });
})();
