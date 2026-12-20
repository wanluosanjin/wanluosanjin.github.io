/**
 * Reusable Giscus comment widget loader.
 * Uses data-mapping="pathname" so the homepage and every project page
 * automatically get their own independent GitHub Discussions thread.
 */
(function loadGiscusComments() {
  const container = document.getElementById('giscus-container');
  if (!container) return;

  const script = document.createElement('script');
  script.src = 'https://giscus.app/client.js';
  script.setAttribute('data-repo', 'wanluosanjin/wanluosanjin.github.io');
  script.setAttribute('data-repo-id', 'R_kgDOK4TMaw');
  script.setAttribute('data-category', 'Announcements');
  script.setAttribute('data-category-id', 'DIC_kwDOK4TMa84CxBgU');
  script.setAttribute('data-mapping', 'pathname');
  script.setAttribute('data-strict', '0');
  script.setAttribute('data-reactions-enabled', '1');
  script.setAttribute('data-emit-metadata', '1');
  script.setAttribute('data-input-position', 'top');
  script.setAttribute('data-theme', 'dark_high_contrast');
  script.setAttribute('data-lang', 'zh-CN');
  script.setAttribute('data-loading', 'lazy');
  script.crossOrigin = 'anonymous';
  script.async = true;

  container.appendChild(script);
})();
