const rail = document.getElementById("workspace-launcher-rail");

if (rail) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isToolbarControl = (element) =>
    element instanceof HTMLElement &&
    element.matches("button, a, [role='button']");

  const controls = () => [...rail.children].filter(isToolbarControl);
  const findToolbarControl = (node) => {
    if (!(node instanceof Element)) return null;
    const control = isToolbarControl(node)
      ? node
      : node.closest("button, a, [role='button']");
    return control?.parentElement === rail ? control : null;
  };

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
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(fallback);
      control.classList.remove("ds-toolbar-entering");
      control.style.removeProperty("--ds-toolbar-enter-delay");
    };
    // Em abas em segundo plano o animationend pode não ser disparado; o fallback
    // garante que o controle volte ao estado normal e possa animar novamente.
    const fallback = setTimeout(finish, 900);
    control.addEventListener("animationend", finish, { once: true });
  }

  refreshOrder();

  const observer = new MutationObserver((mutations) => {
    const added = new Set();
    for (const mutation of mutations) {
      if (mutation.type === "childList") {
        for (const node of mutation.addedNodes) {
          const control = findToolbarControl(node);
          if (control) added.add(control);
        }
      } else if (
        mutation.type === "attributes" &&
        mutation.attributeName === "hidden" &&
        mutation.target.parentElement === rail &&
        !mutation.target.hidden
      ) {
        added.add(mutation.target);
      }
    }

    refreshOrder();
    [...added].forEach((control, index) => enterControl(control, index));
  });

  observer.observe(rail, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["hidden"],
  });
}
