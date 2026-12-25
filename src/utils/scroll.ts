export function scrollToSection(id: string, behavior: ScrollBehavior = "smooth"): void {
  const target = document.getElementById(id);
  if (!target) return;
  const header =
    Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) ||
    0;
  // Pinned chapters cancel the global scroll padding with a negative
  // scroll-margin so their sticky stage can start at the viewport top.
  const scrollMargin =
    Number.parseFloat(getComputedStyle(target).scrollMarginBlockStart) || 0;
  const offset = header + scrollMargin;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior });
}
