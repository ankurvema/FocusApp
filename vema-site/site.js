import { templates } from "./templates.js";

const templateID = new URLSearchParams(window.location.search).get("template");
const selectedTemplate = templates.find(({ id }) => id === templateID);
const posterURL = template => `vema-site/posters/${template.id}.webp`;

if (selectedTemplate) {
  const { id, name, category, summary, width, height } = selectedTemplate;
  document.title = `${name} · VEMA`;
  document.getElementById("template-title").textContent = name;
  document.getElementById("template-category").textContent = category;
  document.getElementById("template-summary").textContent = summary;
  document.getElementById("template-open").href = `vema://template/${id}`;
  const image = document.getElementById("template-image");
  image.width = width;
  image.height = height;
  image.alt = `${name} template preview`;
  image.src = posterURL(selectedTemplate);
  document.getElementById("home-hero").hidden = true;
  document.getElementById("template-hero").hidden = false;
} else if (templateID) {
  document.getElementById("missing-template").hidden = false;
}

const tabs = [...document.querySelectorAll('[role="tab"]')];

function selectTab(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
  }
}

for (const tab of tabs) {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", event => {
    const index = tabs.indexOf(tab);
    const nextIndex = {
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectTab(tabs[nextIndex]);
    tabs[nextIndex].focus();
  });
}

const search = document.getElementById("template-search");
const filter = document.getElementById("template-filter");
const grid = document.getElementById("template-grid");
const results = document.getElementById("template-results");
const showAll = document.getElementById("show-all");
const featuredCount = 8;
let expanded = false;

for (const category of [...new Set(templates.map(template => template.category))].sort()) {
  filter.add(new Option(category, category));
}

function createTemplateCard(template) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.className = "template-card";
  link.href = `?template=${encodeURIComponent(template.id)}`;

  const figure = document.createElement("figure");
  const image = new Image(template.width, template.height);
  image.alt = "";
  image.loading = "lazy";
  image.decoding = "async";
  image.src = posterURL(template);
  figure.append(image);

  const copy = document.createElement("div");
  copy.className = "template-card-copy";
  const name = document.createElement("h3");
  name.textContent = template.name;
  const category = document.createElement("p");
  category.className = "category";
  category.textContent = template.category;
  copy.append(name, category);
  link.append(figure, copy);
  item.append(link);
  return item;
}

function renderTemplates() {
  const query = search.value.trim().toLowerCase();
  const words = query.split(/\s+/);
  const filtering = Boolean(query || filter.value);
  const matches = templates.filter(template => {
    const text = `${template.name} ${template.category} ${template.summary}`.toLowerCase();
    return (!filter.value || template.category === filter.value) &&
      words.every(word => text.includes(word));
  });
  const visible = expanded || filtering ? matches : matches.slice(0, featuredCount);
  grid.replaceChildren(...visible.map(createTemplateCard));
  const count = matches.length;
  results.textContent = count === 0 ? "No templates match. Try a different search or category." :
    visible.length < count ? `Showing ${visible.length} of ${count} templates` :
    `${count} ${count === 1 ? "template" : "templates"}`;
  showAll.hidden = filtering || expanded || count <= featuredCount;
}

search.addEventListener("input", renderTemplates);
filter.addEventListener("change", renderTemplates);
showAll.addEventListener("click", () => {
  expanded = true;
  renderTemplates();
  grid.children[featuredCount]?.querySelector("a")?.focus();
});
document.getElementById("template-controls").hidden = false;
const catalogSize = document.getElementById("catalog-size");
catalogSize.textContent = `${templates.length} templates`;
catalogSize.hidden = false;
renderTemplates();
