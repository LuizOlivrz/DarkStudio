// Shared presentational helpers for the extension catalog and bundled tools.
const SVG_NS = "http://www.w3.org/2000/svg";

export function createVerifiedBadge(label = "") {
  const badge = document.createElement("span");
  badge.className = "ds-verified-cookie";
  badge.setAttribute("role", "img");
  const accessibleLabel = label || "Verified";
  badge.setAttribute("aria-label", accessibleLabel);
  badge.title = accessibleLabel;

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", "#ds-verified-check");
  svg.appendChild(use);
  badge.appendChild(svg);
  return badge;
}

export function createOptionsDetails(summary) {
  const details = document.createElement("details");
  details.className = "ds-extension-options";
  const heading = document.createElement("summary");
  heading.textContent = summary;
  const body = document.createElement("div");
  body.className = "ds-extension-options-body";
  details.append(heading, body);
  return { details, body };
}

export function createExtensionIcon(src, alt = "") {
  if (!src) return null;
  const icon = document.createElement("img");
  icon.className = "ds-extension-icon";
  icon.src = src;
  icon.alt = alt;
  icon.loading = "lazy";
  icon.decoding = "async";
  return icon;
}

export function createLearnMoreLink(href, label) {
  const link = document.createElement("a");
  link.className = "ds-extension-learn";
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = label;
  return link;
}
