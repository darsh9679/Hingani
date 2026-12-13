export function initializeNavigation(): void {
  const navigation = document.getElementById("nav");
  if (!navigation) return;

  const toggle = navigation.querySelector<HTMLButtonElement>(".nv-tg");
  if (!toggle) return;

  const setOpen = (open: boolean): void => {
    navigation.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  toggle.addEventListener("click", () => setOpen(!navigation.classList.contains("open")));
  navigation.querySelectorAll<HTMLAnchorElement>("ul a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1060) setOpen(false);
  });
}
