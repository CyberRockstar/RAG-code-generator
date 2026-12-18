/* Shared page bootstrap — include after nav.js, store.js, theme.js */
function platformPageInit(renderFn) {
  document.addEventListener('DOMContentLoaded', async () => {
    await window.PlatformStore?.refreshFromApis?.();
    renderFn();
  });
}
