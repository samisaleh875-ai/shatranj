(() => {
  "use strict";
  const clock = document.getElementById("sp-clock");
  const date = document.getElementById("sp-date");
  const updateClock = () => {
    const now = new Date();
    if (clock) clock.textContent = new Intl.DateTimeFormat("ar-EG", {hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(now);
    if (date) date.textContent = new Intl.DateTimeFormat("ar-EG", {weekday:"long",day:"numeric",month:"long"}).format(now);
  };
  updateClock();
  window.setInterval(updateClock, 1000);

  const search = document.getElementById("sp-search");
  const cards = [...document.querySelectorAll(".sp-card")];
  const filters = [...document.querySelectorAll("[data-filter]")];
  const empty = document.getElementById("sp-empty");
  let active = "all";
  const apply = () => {
    const term = (search?.value || "").trim().toLocaleLowerCase("ar");
    let visible = 0;
    cards.forEach(card => {
      const matchKind = active === "all" || card.dataset.kind === active;
      const haystack = (card.dataset.search + " " + card.textContent).toLocaleLowerCase("ar");
      const matchText = !term || haystack.includes(term);
      card.hidden = !(matchKind && matchText);
      if (!card.hidden) visible++;
    });
    if (empty) empty.hidden = visible !== 0;
  };
  filters.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === active));
    button.addEventListener("click", () => {
      active = button.dataset.filter;
      filters.forEach(item => {
        const selected = item === button;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      apply();
    });
  });
  search?.addEventListener("input", apply);
  document.addEventListener("keydown", event => {
    if (event.key === "/" && !["INPUT","TEXTAREA"].includes(document.activeElement?.tagName)) {
      event.preventDefault(); search?.focus();
    }
    if (event.key === "Escape" && document.activeElement === search) {
      search.value = ""; search.blur(); apply();
    }
  });
  const menuButton = document.getElementById("sp-menu");
  const navigation = document.getElementById("sp-nav");
  const closeMenu = () => {
    navigation?.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "فتح قائمة التنقل");
  };
  menuButton?.addEventListener("click", () => {
    const open = !navigation?.classList.contains("is-open");
    navigation?.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "إغلاق قائمة التنقل" : "فتح قائمة التنقل");
  });
  navigation?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });
  const theme = document.getElementById("sp-theme");
  const themeKey = "shatranj.preview.theme";
  const setTheme = light => {
    document.body.classList.toggle("sp-light", light);
    if (theme) {
      theme.setAttribute("aria-pressed", String(light));
      theme.title = light ? "التبديل إلى المظهر الداكن" : "التبديل إلى المظهر الفاتح";
      theme.setAttribute("aria-label", theme.title);
    }
  };
  let savedTheme = null;
  try { savedTheme = window.localStorage.getItem(themeKey); } catch (_) {}
  setTheme(savedTheme === "light");
  theme?.addEventListener("click", () => {
    const light = !document.body.classList.contains("sp-light");
    setTheme(light);
    try { window.localStorage.setItem(themeKey, light ? "light" : "dark"); } catch (_) {}
  });
})();
