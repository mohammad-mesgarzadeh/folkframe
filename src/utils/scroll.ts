export function scrollToSection(id: string, behavior: ScrollBehavior = "smooth"): void {
  const target = document.getElementById(id);
  if (!target) return;
  const header =
    Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) ||
    0;
  const top = target.getBoundingClientRect().top + window.scrollY - header;
  window.scrollTo({ top: Math.max(0, top), behavior });
}
