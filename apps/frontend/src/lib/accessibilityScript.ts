/**
 * Blocking script that applies accessibility attributes immediately on page load.
 * This prevents FOUC (Flash of Unstyled Content) by reading from localStorage
 * before React hydration. It has to be a plain <script>: next/script, even with beforeInteractive, runs it when the page
 * is already showing.
 */
export const accessibilityScript = `
(function() {
  try {
    var raw = localStorage.getItem('accessibilityPrefs');
    var prefs = JSON.parse(raw || '{}') || {};
    var doc = document.documentElement;
    
    // Apply high contrast
    if (prefs.highContrast) {
      doc.setAttribute('data-contrast', '');
    }
    
    // Apply reduced motion
    if (prefs.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      doc.setAttribute('data-reduce-motion', '');
    }
    
    // Apply dyslexic font
    if (prefs.dyslexicFont) {
      doc.setAttribute('data-dyslexic-font', '');
    }
    
    // Apply daltonism mode
    if (prefs.daltonismMode === 'deuteranopia') {
      doc.setAttribute('data-deuteranopia', '');
    } else if (prefs.daltonismMode === 'protanopia') {
      doc.setAttribute('data-protanopia', '');
    } else if (prefs.daltonismMode === 'tritanopia') {
      doc.setAttribute('data-tritanopia', '');
    }
  } catch(e) {
    // Ignore errors
  }
})();
`;
