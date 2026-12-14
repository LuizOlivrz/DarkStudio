const rail = document.getElementById("workspace-launcher-rail");

if (rail) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isToolbarControl = (element) =>
    element instanceof HTMLElement &&
    element.matches("button, a, [role='button']");

  const controls = () => [...rail.children].filter(isToolbarControl);

  function refreshOrder() {
    let order = 0;
    controls().forEach((control) => {
      if (!control.classList.contains("workspace-launcher")) {
        control.classList.add("workspace-launcher");
      }
      const index = control.hidden ? order : order++;
      control.style.setProperty("--ds-toolbar-delay", `${620 + index * 120}ms`);
    });
  }

  function enterControl(control, sequence = 0) {
    if (
      !isToolbarControl(control) ||
      control.hidden ||
      reducedMotion.matches ||
      !document.documentElement.classList.contains("ds-boot-complete") ||
      control.classList.contains("ds-toolbar-entering")
    ) return;

    control.style.setProperty("--ds-toolbar-enter-delay", `${sequence * 120}ms`);
    control.classList.add("ds-toolbar-entering");
    control.addEventListener("animationend", () => {
      control.classList.remove("ds-toolbar-entering");
      control.style.removeProperty("--ds-toolbar-enter-delay");
    }, { once: true });
  }

  refreshOrder();

  const observer = new MutationObserver((mutations) => {
    const added = [];
    for (const mutation of mutations) {
      if (mutation.type === "childList") {
        for (const node of mutation.addedNodes) {
          if (isToolbarControl(node) && node.parentElement === rail) added.push(node);
        }
      } else if (
        mutation.type === "attributes" &&
        mutation.attributeName === "hidden" &&
        mutation.target.parentElement === rail &&
        !mutation.target.hidden
      ) {
        added.push(mutation.target);
      }
    }

    refreshOrder();
    added.forEach((control, index) => enterControl(control, index));
  });

  observer.observe(rail, {
    childList: true,
    attributes: true,
    attributeFilter: ["hidden"],
  });
}
