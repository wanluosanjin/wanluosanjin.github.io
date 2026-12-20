/**
 * Site-wide Appearance & Custom CSS/JS Settings Popover
 * Persists in localStorage and applies across homepage and all project pages.
 */
(function initSiteSettings() {
  const STORAGE_KEY = 'wanluosanjin_site_settings_v1';

  const DEFAULT_SETTINGS = {
    bgType: 'default', // 'default' | 'solid' | 'gradient' | 'image'
    bgColor1: '#0a0d14',
    bgColor2: '#1e1b4b',
    bgAngle: 135,
    bgImageUrl: '',
    bgOverlayOpacity: 0.45,
    bgSize: 'cover',

    textPrimary: '#f1f5f9',
    textSecondary: '#94a3b8',
    accent: '#38bdf8',
    fontSize: 16,
    fontFamily: 'default',

    cardBg: '#141a28',
    cardOpacity: 0.78,
    cardBorder: '#334155',
    cardRadius: 20,
    cardBlur: 10,

    btnBg: '#0284c7',
    btnText: '#ffffff',
    btnBorder: '#38bdf8',
    btnRadius: 10,

    labelBg: '#1e293b',
    labelText: '#94a3b8',
    labelBorder: '#334155',
    labelRadius: 6,
    labelFontSize: 12,

    customCss: '',
    customJs: '',
    autoRunJs: true,
  };

  const PRESETS = [
    {
      name: '默认赛博暗夜',
      swatch: '#0a0d14',
      values: { ...DEFAULT_SETTINGS },
    },
    {
      name: '霓虹紫夜',
      swatch: '#2e1065',
      values: {
        bgType: 'gradient',
        bgColor1: '#090617',
        bgColor2: '#2e1065',
        bgAngle: 145,
        textPrimary: '#f5f3ff',
        textSecondary: '#c4b5fd',
        accent: '#e879f9',
        cardBg: '#1b1135',
        cardOpacity: 0.78,
        cardBorder: '#6d28d9',
        btnBg: '#9333ea',
        btnText: '#ffffff',
        btnBorder: '#e879f9',
        labelBg: '#3b0764',
        labelText: '#f0abfc',
        labelBorder: '#7e22ce',
      },
    },
    {
      name: '深海极光',
      swatch: '#042f2e',
      values: {
        bgType: 'gradient',
        bgColor1: '#04121b',
        bgColor2: '#064e3b',
        bgAngle: 160,
        textPrimary: '#ecfdf5',
        textSecondary: '#99f6e4',
        accent: '#2dd4bf',
        cardBg: '#0a2229',
        cardOpacity: 0.8,
        cardBorder: '#115e59',
        btnBg: '#0d9488',
        btnText: '#ffffff',
        btnBorder: '#2dd4bf',
        labelBg: '#134e4a',
        labelText: '#5eead4',
        labelBorder: '#0f766e',
      },
    },
    {
      name: '暖阳琥珀',
      swatch: '#451a03',
      values: {
        bgType: 'gradient',
        bgColor1: '#140c06',
        bgColor2: '#451a03',
        bgAngle: 135,
        textPrimary: '#fffbeb',
        textSecondary: '#fcd34d',
        accent: '#f59e0b',
        cardBg: '#231409',
        cardOpacity: 0.82,
        cardBorder: '#78350f',
        btnBg: '#d97706',
        btnText: '#ffffff',
        btnBorder: '#fbbf24',
        labelBg: '#451a03',
        labelText: '#fde68a',
        labelBorder: '#92400e',
      },
    },
    {
      name: '清爽浅色',
      swatch: '#f1f5f9',
      values: {
        bgType: 'solid',
        bgColor1: '#f1f5f9',
        bgColor2: '#e2e8f0',
        textPrimary: '#0f172a',
        textSecondary: '#475569',
        accent: '#0284c7',
        cardBg: '#ffffff',
        cardOpacity: 0.92,
        cardBorder: '#cbd5e1',
        btnBg: '#0284c7',
        btnText: '#ffffff',
        btnBorder: '#0369a1',
        labelBg: '#e0f2fe',
        labelText: '#0369a1',
        labelBorder: '#7dd3fc',
      },
    },
  ];

  function hexToRgba(hex, alpha) {
    const clean = (hex || '#000000').replace('#', '');
    const full =
      clean.length === 3
        ? clean
            .split('')
            .map((c) => c + c)
            .join('')
        : clean.padEnd(6, '0');
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return null;
    }
  }

  function saveSettings(cfg) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  }

  function clearSettings() {
    localStorage.removeItem(STORAGE_KEY);
  }

  function getOrCreateStyle(id) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      document.head.appendChild(el);
    }
    return el;
  }

  function getFontFamilyCss(key) {
    switch (key) {
      case 'serif':
        return "'Georgia', 'Noto Serif SC', 'Songti SC', serif";
      case 'mono':
        return "'Cascadia Code', 'Fira Code', Consolas, monospace";
      case 'system':
        return "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
      default:
        return "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";
    }
  }

  function buildThemeCss(cfg) {
    const cardBgRgba = hexToRgba(cfg.cardBg, cfg.cardOpacity);
    const cardHoverRgba = hexToRgba(cfg.cardBg, Math.min(1, Number(cfg.cardOpacity) + 0.1));
    const accentGlow = hexToRgba(cfg.accent, 0.28);

    let bgRule = '';
    if (cfg.bgType === 'solid') {
      bgRule = `background-color: ${cfg.bgColor1} !important; background-image: none !important;`;
    } else if (cfg.bgType === 'gradient') {
      bgRule = `background-color: ${cfg.bgColor1} !important; background-image: linear-gradient(${cfg.bgAngle}deg, ${cfg.bgColor1}, ${cfg.bgColor2}) !important; background-attachment: fixed !important;`;
    } else if (cfg.bgType === 'image' && cfg.bgImageUrl.trim()) {
      const safeUrl = cfg.bgImageUrl.trim().replace(/"/g, '\\"');
      const dim = Number(cfg.bgOverlayOpacity);
      bgRule = `
        background-color: ${cfg.bgColor1} !important;
        background-image: linear-gradient(rgba(0, 0, 0, ${dim}), rgba(0, 0, 0, ${dim})), url("${safeUrl}") !important;
        background-size: ${cfg.bgSize} !important;
        background-position: center center !important;
        background-attachment: fixed !important;
        background-repeat: no-repeat !important;
      `;
    }

    return `
      :root {
        --text-primary: ${cfg.textPrimary};
        --text-secondary: ${cfg.textSecondary};
        --accent: ${cfg.accent};
        --accent-glow: ${accentGlow};
        --bg-card: ${cardBgRgba};
        --bg-card-hover: ${cardHoverRgba};
        --border-subtle: ${cfg.cardBorder};
        --radius-lg: ${cfg.cardRadius}px;
      }

      html {
        font-size: ${cfg.fontSize}px;
      }

      body {
        ${bgRule}
        color: ${cfg.textPrimary};
        font-family: ${getFontFamilyCss(cfg.fontFamily)};
      }

      .hero h1 {
        background: none !important;
        -webkit-text-fill-color: ${cfg.textPrimary} !important;
        color: ${cfg.textPrimary} !important;
      }

      .hero p,
      .project-desc,
      .section-subtitle,
      .comments-hint,
      .info-card p,
      .info-card li,
      .project-page-header p {
        color: ${cfg.textSecondary};
      }

      .project-card,
      .comments-card,
      .info-card {
        background: ${cardBgRgba} !important;
        border-color: ${cfg.cardBorder} !important;
        border-radius: ${cfg.cardRadius}px !important;
        backdrop-filter: blur(${cfg.cardBlur}px);
        -webkit-backdrop-filter: blur(${cfg.cardBlur}px);
      }

      .project-card:hover {
        background: ${cardHoverRgba} !important;
        border-color: ${cfg.accent} !important;
      }

      .btn-primary,
      .btn-secondary,
      .btn-back,
      .hud-btn {
        background: ${cfg.btnBg} !important;
        color: ${cfg.btnText} !important;
        border: 1px solid ${cfg.btnBorder} !important;
        border-radius: ${cfg.btnRadius}px !important;
      }

      .tag,
      .hero-badge,
      .project-status,
      .overlay-badge,
      .hud-pill {
        background: ${cfg.labelBg} !important;
        color: ${cfg.labelText} !important;
        border-color: ${cfg.labelBorder} !important;
        border-radius: ${cfg.labelRadius}px !important;
        font-size: ${cfg.labelFontSize}px !important;
      }

      .hud-pill-label,
      .hud-pill-value {
        color: ${cfg.labelText} !important;
      }
    `;
  }

  function applySettings(cfg, { runJs = false } = {}) {
    const themeStyle = getOrCreateStyle('user-theme-overrides');
    const customCssStyle = getOrCreateStyle('user-custom-css');

    if (!cfg) {
      themeStyle.textContent = '';
      customCssStyle.textContent = '';
      return { ok: true };
    }

    themeStyle.textContent = buildThemeCss(cfg);
    customCssStyle.textContent = cfg.customCss || '';

    if (runJs && cfg.customJs && cfg.customJs.trim()) {
      try {
        const fn = new Function(cfg.customJs);
        fn();
      } catch (err) {
        console.error('[Site Settings] Custom JS Error:', err);
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    }

    return { ok: true };
  }

  // Apply saved settings immediately on load
  const initialSaved = loadSettings();
  if (initialSaved) {
    applySettings(initialSaved, { runJs: Boolean(initialSaved.autoRunJs) });
  }

  // ============================================
  // Build Trigger Button & Popover DOM
  // ============================================
  function mountUI() {
    const navInner = document.querySelector('.nav-inner');
    if (!navInner) return;

    const navLinks = navInner.querySelector('.nav-links');

    const triggerBtn = document.createElement('button');
    triggerBtn.type = 'button';
    triggerBtn.id = 'btn-site-settings';
    triggerBtn.className = 'sp-trigger-btn';
    triggerBtn.setAttribute('aria-expanded', 'false');
    triggerBtn.setAttribute('aria-controls', 'site-settings-popover');
    triggerBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
      </svg>
      <span>设置</span>
    `;

    if (navLinks) {
      navLinks.appendChild(triggerBtn);
    } else {
      navInner.appendChild(triggerBtn);
    }

    // Backdrop
    const backdrop = document.createElement('div');
    backdrop.className = 'sp-backdrop';
    document.body.appendChild(backdrop);

    // Popover
    const popover = document.createElement('div');
    popover.id = 'site-settings-popover';
    popover.className = 'sp-popover';
    popover.setAttribute('role', 'dialog');
    popover.setAttribute('aria-label', '页面外观与自定义脚本设置');

    const presetsHtml = PRESETS.map(
      (p, idx) =>
        `<button type="button" class="sp-preset-btn" data-preset="${idx}">
          <span class="sp-swatch" style="background:${p.swatch}"></span>${p.name}
        </button>`
    ).join('');

    popover.innerHTML = `
      <div class="sp-header">
        <div class="sp-header-title">
          <h2>页面外观与脚本设置</h2>
          <span class="sp-header-badge">点击应用生效</span>
        </div>
        <button type="button" class="sp-close-btn" id="sp-close" aria-label="关闭设置">×</button>
      </div>

      <div class="sp-tabs" role="tablist">
        <button type="button" class="sp-tab active" data-tab="bg" role="tab">页面背景</button>
        <button type="button" class="sp-tab" data-tab="text-card" role="tab">文字与卡片</button>
        <button type="button" class="sp-tab" data-tab="btn-label" role="tab">按钮与标签</button>
        <button type="button" class="sp-tab" data-tab="css" role="tab">自定义 CSS</button>
        <button type="button" class="sp-tab" data-tab="js" role="tab">自定义 JS</button>
      </div>

      <div class="sp-body">
        <!-- Tab 1: Background -->
        <div class="sp-panel active" data-panel="bg">
          <div class="sp-group">
            <div class="sp-group-title">
              <span>一键主题预设</span>
              <span class="sp-group-desc">选择后仍需点击「应用生效」</span>
            </div>
            <div class="sp-presets">${presetsHtml}</div>
          </div>

          <div class="sp-group">
            <div class="sp-group-title"><span>背景样式</span></div>
            <div class="sp-grid">
              <div class="sp-field">
                <label class="sp-label" for="sp-bgType">背景类型</label>
                <select class="sp-select" id="sp-bgType">
                  <option value="default">默认赛博光晕</option>
                  <option value="solid">纯色背景</option>
                  <option value="gradient">双色渐变</option>
                  <option value="image">背景图片 (URL)</option>
                </select>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-bgAngle">
                  <span>渐变角度</span>
                  <span class="sp-value-tag" id="sp-bgAngle-val">135°</span>
                </label>
                <input class="sp-range" id="sp-bgAngle" type="range" min="0" max="360" step="5" />
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-bgColor1">背景主色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-bgColor1" type="color" />
                  <input class="sp-text-input" id="sp-bgColor1-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-bgColor2">渐变副色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-bgColor2" type="color" />
                  <input class="sp-text-input" id="sp-bgColor2-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field sp-field--full">
                <label class="sp-label" for="sp-bgImageUrl">背景图片 URL（选择「背景图片」时生效）</label>
                <input
                  class="sp-text-input"
                  id="sp-bgImageUrl"
                  type="url"
                  placeholder="https://example.com/wallpaper.jpg"
                />
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-bgOverlayOpacity">
                  <span>背景图暗化遮罩</span>
                  <span class="sp-value-tag" id="sp-bgOverlayOpacity-val">45%</span>
                </label>
                <input class="sp-range" id="sp-bgOverlayOpacity" type="range" min="0" max="0.9" step="0.05" />
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-bgSize">图片填充方式</label>
                <select class="sp-select" id="sp-bgSize">
                  <option value="cover">铺满裁剪 (cover)</option>
                  <option value="contain">完整显示 (contain)</option>
                  <option value="auto">原始尺寸 (auto)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 2: Text & Cards -->
        <div class="sp-panel" data-panel="text-card">
          <div class="sp-group">
            <div class="sp-group-title"><span>文字与排版</span></div>
            <div class="sp-grid">
              <div class="sp-field">
                <label class="sp-label" for="sp-textPrimary">主文字颜色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-textPrimary" type="color" />
                  <input class="sp-text-input" id="sp-textPrimary-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-textSecondary">次级文字颜色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-textSecondary" type="color" />
                  <input class="sp-text-input" id="sp-textSecondary-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-accent">主题强调色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-accent" type="color" />
                  <input class="sp-text-input" id="sp-accent-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-fontFamily">全局字体</label>
                <select class="sp-select" id="sp-fontFamily">
                  <option value="default">Inter + 系统无衬线（默认）</option>
                  <option value="system">纯系统默认字体</option>
                  <option value="serif">衬线字体 (Serif)</option>
                  <option value="mono">等宽编程字体 (Monospace)</option>
                </select>
              </div>

              <div class="sp-field sp-field--full">
                <label class="sp-label" for="sp-fontSize">
                  <span>全局基础字号</span>
                  <span class="sp-value-tag" id="sp-fontSize-val">16px</span>
                </label>
                <input class="sp-range" id="sp-fontSize" type="range" min="13" max="20" step="1" />
              </div>
            </div>
          </div>

          <div class="sp-group">
            <div class="sp-group-title"><span>卡片容器样式</span></div>
            <div class="sp-grid">
              <div class="sp-field">
                <label class="sp-label" for="sp-cardBg">卡片背景色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-cardBg" type="color" />
                  <input class="sp-text-input" id="sp-cardBg-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-cardBorder">卡片边框颜色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-cardBorder" type="color" />
                  <input class="sp-text-input" id="sp-cardBorder-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-cardOpacity">
                  <span>卡片不透明度</span>
                  <span class="sp-value-tag" id="sp-cardOpacity-val">78%</span>
                </label>
                <input class="sp-range" id="sp-cardOpacity" type="range" min="0.2" max="1" step="0.02" />
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-cardRadius">
                  <span>卡片圆角</span>
                  <span class="sp-value-tag" id="sp-cardRadius-val">20px</span>
                </label>
                <input class="sp-range" id="sp-cardRadius" type="range" min="0" max="32" step="1" />
              </div>

              <div class="sp-field sp-field--full">
                <label class="sp-label" for="sp-cardBlur">
                  <span>卡片毛玻璃模糊</span>
                  <span class="sp-value-tag" id="sp-cardBlur-val">10px</span>
                </label>
                <input class="sp-range" id="sp-cardBlur" type="range" min="0" max="24" step="1" />
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 3: Buttons & Labels -->
        <div class="sp-panel" data-panel="btn-label">
          <div class="sp-group">
            <div class="sp-group-title"><span>按钮样式</span></div>
            <div class="sp-grid">
              <div class="sp-field">
                <label class="sp-label" for="sp-btnBg">按钮背景色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-btnBg" type="color" />
                  <input class="sp-text-input" id="sp-btnBg-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-btnText">按钮文字颜色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-btnText" type="color" />
                  <input class="sp-text-input" id="sp-btnText-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-btnBorder">按钮边框颜色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-btnBorder" type="color" />
                  <input class="sp-text-input" id="sp-btnBorder-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-btnRadius">
                  <span>按钮圆角</span>
                  <span class="sp-value-tag" id="sp-btnRadius-val">10px</span>
                </label>
                <input class="sp-range" id="sp-btnRadius" type="range" min="0" max="32" step="1" />
              </div>
            </div>
          </div>

          <div class="sp-group">
            <div class="sp-group-title"><span>标签 / Label / 徽章样式</span></div>
            <div class="sp-grid">
              <div class="sp-field">
                <label class="sp-label" for="sp-labelBg">标签背景色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-labelBg" type="color" />
                  <input class="sp-text-input" id="sp-labelBg-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-labelText">标签文字颜色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-labelText" type="color" />
                  <input class="sp-text-input" id="sp-labelText-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-labelBorder">标签边框颜色</label>
                <div class="sp-color-row">
                  <input class="sp-color-input" id="sp-labelBorder" type="color" />
                  <input class="sp-text-input" id="sp-labelBorder-hex" type="text" maxlength="7" />
                </div>
              </div>

              <div class="sp-field">
                <label class="sp-label" for="sp-labelRadius">
                  <span>标签圆角</span>
                  <span class="sp-value-tag" id="sp-labelRadius-val">6px</span>
                </label>
                <input class="sp-range" id="sp-labelRadius" type="range" min="0" max="24" step="1" />
              </div>

              <div class="sp-field sp-field--full">
                <label class="sp-label" for="sp-labelFontSize">
                  <span>标签字号</span>
                  <span class="sp-value-tag" id="sp-labelFontSize-val">12px</span>
                </label>
                <input class="sp-range" id="sp-labelFontSize" type="range" min="11" max="16" step="1" />
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 4: Custom CSS -->
        <div class="sp-panel" data-panel="css">
          <div class="sp-group">
            <div class="sp-group-title">
              <span>自定义 CSS</span>
              <span class="sp-group-desc">优先级高于内置样式</span>
            </div>
            <textarea
              id="sp-customCss"
              class="sp-code-area"
              spellcheck="false"
              placeholder="/* 在这里编写任意 CSS，点击「应用生效」后立即注入页面 */\n.hero h1 {\n  text-shadow: 0 0 24px rgba(56, 189, 248, 0.55);\n}"
            ></textarea>
            <p class="sp-hint">提示：自定义 CSS 会自动保存在本地浏览器，并在主页与所有成果物页面生效。</p>
          </div>
        </div>

        <!-- Tab 5: Custom JS -->
        <div class="sp-panel" data-panel="js">
          <div class="sp-group">
            <div class="sp-group-title">
              <span>自定义 JavaScript</span>
              <span class="sp-group-desc">点击「应用生效」时运行</span>
            </div>
            <textarea
              id="sp-customJs"
              class="sp-code-area"
              spellcheck="false"
              placeholder="// 在这里编写自定义 JS，点击「应用生效」后执行\n// 示例：修改页面标题文字\n// document.querySelector('.hero h1').textContent = '我的自定义空间';"
            ></textarea>
            <label class="sp-checkbox-row" style="margin-top: 12px;">
              <input type="checkbox" id="sp-autoRunJs" checked />
              <span>刷新或跳转页面时自动运行此自定义 JS</span>
            </label>
            <p class="sp-hint">注意：自定义 JS 仅在你自己的浏览器本地运行；如代码存在语法或运行错误，会在底部提示且不会影响设置面板。</p>
          </div>
        </div>
      </div>

      <div class="sp-footer">
        <div id="sp-status" class="sp-status" aria-live="polite"></div>
        <div class="sp-footer-actions">
          <button type="button" class="sp-btn sp-btn--danger" id="sp-reset">恢复默认</button>
          <button type="button" class="sp-btn sp-btn--ghost" id="sp-cancel">取消</button>
          <button type="button" class="sp-btn sp-btn--primary" id="sp-apply">应用生效</button>
        </div>
      </div>
    `;

    document.body.appendChild(popover);

    // ============================================
    // Form Binding Helpers
    // ============================================
    const colorKeys = [
      'bgColor1',
      'bgColor2',
      'textPrimary',
      'textSecondary',
      'accent',
      'cardBg',
      'cardBorder',
      'btnBg',
      'btnText',
      'btnBorder',
      'labelBg',
      'labelText',
      'labelBorder',
    ];

    const rangeConfigs = [
      { key: 'bgAngle', fmt: (v) => `${v}°` },
      { key: 'bgOverlayOpacity', fmt: (v) => `${Math.round(Number(v) * 100)}%` },
      { key: 'fontSize', fmt: (v) => `${v}px` },
      { key: 'cardOpacity', fmt: (v) => `${Math.round(Number(v) * 100)}%` },
      { key: 'cardRadius', fmt: (v) => `${v}px` },
      { key: 'cardBlur', fmt: (v) => `${v}px` },
      { key: 'btnRadius', fmt: (v) => `${v}px` },
      { key: 'labelRadius', fmt: (v) => `${v}px` },
      { key: 'labelFontSize', fmt: (v) => `${v}px` },
    ];

    const statusEl = popover.querySelector('#sp-status');
    function setStatus(msg, isError = false) {
      statusEl.textContent = msg;
      statusEl.classList.toggle('error', isError);
    }

    function populateForm(cfg) {
      popover.querySelector('#sp-bgType').value = cfg.bgType;
      popover.querySelector('#sp-bgImageUrl').value = cfg.bgImageUrl || '';
      popover.querySelector('#sp-bgSize').value = cfg.bgSize;
      popover.querySelector('#sp-fontFamily').value = cfg.fontFamily;
      popover.querySelector('#sp-customCss').value = cfg.customCss || '';
      popover.querySelector('#sp-customJs').value = cfg.customJs || '';
      popover.querySelector('#sp-autoRunJs').checked = Boolean(cfg.autoRunJs);

      for (const k of colorKeys) {
        const picker = popover.querySelector(`#sp-${k}`);
        const hexInput = popover.querySelector(`#sp-${k}-hex`);
        if (picker) picker.value = cfg[k];
        if (hexInput) hexInput.value = cfg[k];
      }

      for (const { key, fmt } of rangeConfigs) {
        const input = popover.querySelector(`#sp-${key}`);
        const valTag = popover.querySelector(`#sp-${key}-val`);
        if (input) input.value = String(cfg[key]);
        if (valTag) valTag.textContent = fmt(cfg[key]);
      }
    }

    function readForm() {
      const cfg = {
        ...DEFAULT_SETTINGS,
        bgType: popover.querySelector('#sp-bgType').value,
        bgImageUrl: popover.querySelector('#sp-bgImageUrl').value.trim(),
        bgSize: popover.querySelector('#sp-bgSize').value,
        fontFamily: popover.querySelector('#sp-fontFamily').value,
        customCss: popover.querySelector('#sp-customCss').value,
        customJs: popover.querySelector('#sp-customJs').value,
        autoRunJs: popover.querySelector('#sp-autoRunJs').checked,
      };

      for (const k of colorKeys) {
        cfg[k] = popover.querySelector(`#sp-${k}`).value;
      }
      for (const { key } of rangeConfigs) {
        cfg[key] = Number(popover.querySelector(`#sp-${key}`).value);
      }
      return cfg;
    }

    // Sync color pickers <-> hex inputs
    for (const k of colorKeys) {
      const picker = popover.querySelector(`#sp-${k}`);
      const hexInput = popover.querySelector(`#sp-${k}-hex`);
      picker.addEventListener('input', () => {
        hexInput.value = picker.value;
        setStatus('有未应用的更改');
      });
      hexInput.addEventListener('input', () => {
        const v = hexInput.value.trim();
        if (/^#[0-9a-fA-F]{6}$/.test(v)) {
          picker.value = v;
        }
        setStatus('有未应用的更改');
      });
    }

    // Sync range sliders <-> value labels
    for (const { key, fmt } of rangeConfigs) {
      const input = popover.querySelector(`#sp-${key}`);
      const valTag = popover.querySelector(`#sp-${key}-val`);
      input.addEventListener('input', () => {
        valTag.textContent = fmt(input.value);
        setStatus('有未应用的更改');
      });
    }

    // Other inputs mark dirty
    popover.querySelectorAll('select, #sp-bgImageUrl, #sp-customCss, #sp-customJs, #sp-autoRunJs').forEach((el) => {
      el.addEventListener('input', () => setStatus('有未应用的更改'));
      el.addEventListener('change', () => setStatus('有未应用的更改'));
    });

    // Presets
    popover.querySelectorAll('.sp-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = PRESETS[Number(btn.dataset.preset)];
        if (!preset) return;
        const current = readForm();
        populateForm({ ...current, ...preset.values });
        setStatus(`已载入预设「${preset.name}」，点击「应用生效」`);
      });
    });

    // Tabs switching
    const tabs = popover.querySelectorAll('.sp-tab');
    const panels = popover.querySelectorAll('.sp-panel');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    // Open / Close
    let isOpen = false;
    function openPopover() {
      const activeCfg = loadSettings() || DEFAULT_SETTINGS;
      populateForm(activeCfg);
      setStatus('');
      isOpen = true;
      popover.classList.add('open');
      backdrop.classList.add('open');
      triggerBtn.setAttribute('aria-expanded', 'true');
    }

    function closePopover() {
      isOpen = false;
      popover.classList.remove('open');
      backdrop.classList.remove('open');
      triggerBtn.setAttribute('aria-expanded', 'false');
    }

    triggerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isOpen) closePopover();
      else openPopover();
    });

    popover.querySelector('#sp-close').addEventListener('click', closePopover);
    popover.querySelector('#sp-cancel').addEventListener('click', closePopover);
    backdrop.addEventListener('click', closePopover);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        closePopover();
      }
    });

    // Apply button
    popover.querySelector('#sp-apply').addEventListener('click', () => {
      const cfg = readForm();
      saveSettings(cfg);
      const res = applySettings(cfg, { runJs: true });
      if (res.ok) {
        setStatus('已应用并保存 ✓');
      } else {
        setStatus(`样式已应用，但自定义 JS 报错: ${res.error}`, true);
      }
    });

    // Reset button
    popover.querySelector('#sp-reset').addEventListener('click', () => {
      clearSettings();
      populateForm(DEFAULT_SETTINGS);
      applySettings(null);
      setStatus('已恢复默认设置 ✓');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountUI);
  } else {
    mountUI();
  }
})();
