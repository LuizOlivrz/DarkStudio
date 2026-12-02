const root = document.documentElement;
const navigation = performance.getEntriesByType?.("navigation")?.[0];
const isReload = navigation?.type === "reload";
if (isReload) {
  root.classList.add("ds-reload-boot");
  const reloadStyle = document.createElement("style");
  reloadStyle.textContent =
    "html.ds-reload-boot,html.ds-reload-boot body{background:#000!important}html.ds-reload-boot body #Website-Container{opacity:0!important;visibility:hidden!important}";
  document.head.appendChild(reloadStyle);
} else if (navigation?.type !== "back_forward") {
  root.classList.add("ds-boot");
}
window.addEventListener(
  "beforeunload",
  () => root.classList.add("ds-reload-exit"),
  { once: true },
);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) root.classList.remove("ds-reload-exit");
});
if (window.darkStudioDesktop?.isDesktop) root.classList.add("desktop-app");
const isMobile = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|Mobile/i.test(navigator.userAgent);
const stylesheet = document.createElement("link");
stylesheet.rel = "stylesheet";
stylesheet.href = isMobile ? "Extras/Code/mobile.css" : "Extras/Code/dark.css";
document.head.appendChild(stylesheet);
