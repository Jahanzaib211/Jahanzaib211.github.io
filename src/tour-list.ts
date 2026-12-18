export interface TourChoice {
  name: string;
  href: string;
  detail?: string;
  icon?: string;
}

const SVG_NS = "http://www.w3.org/2000/svg";
let instance = 0;

function createArrow(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "tour-list__arrow");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");

  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", "M4 12h15M13.5 6.5 19 12l-5.5 5.5");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.75");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");

  svg.append(path);
  return svg;
}

function createIcon(src: string): HTMLImageElement {
  const img = document.createElement("img");
  img.className = "tour-list__icon";
  img.src = src;
  img.alt = "";
  img.width = 32;
  img.height = 32;
  img.decoding = "async";
  img.loading = "lazy";
  img.draggable = false;
  img.setAttribute("aria-hidden", "true");
  img.addEventListener("error", () => img.remove(), { once: true });
  return img;
}

export function choiceList(
  items: TourChoice[],
  label: string,
): HTMLElement {
  const base = `tour-list-${++instance}`;

  const nav = document.createElement("nav");
  nav.className = "tour-list";
  nav.setAttribute("aria-label", label);

  const list = document.createElement("ul");
  list.className = "tour-list__items";
  // Preserves list semantics in WebKit when list-style is removed.
  list.setAttribute("role", "list");

  items.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "tour-list__item";

    const link = document.createElement("a");
    link.className = "tour-list__link";
    link.setAttribute("href", item.href);

    if (item.icon) {
      link.append(createIcon(item.icon));
    }

    const body = document.createElement("span");
    body.className = "tour-list__body";

    const name = document.createElement("span");
    const nameId = `${base}-name-${index}`;
    name.className = "tour-list__name";
    name.id = nameId;
    name.textContent = item.name;
    if (item.icon) {
      name.dir = "ltr";
    }
    body.append(name);
    link.setAttribute("aria-labelledby", nameId);

    if (item.detail) {
      const detail = document.createElement("span");
      const detailId = `${base}-detail-${index}`;
      detail.className = "tour-list__detail";
      detail.id = detailId;
      detail.textContent = item.detail;
      body.append(detail);
      link.setAttribute("aria-describedby", detailId);
    }

    link.append(body, createArrow());
    li.append(link);
    list.append(li);
  });

  nav.append(list);
  return nav;
}
