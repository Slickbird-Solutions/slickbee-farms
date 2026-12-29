/**
 * Slickbee Farms — Shared Navigation & Minor UI Interactions
 */

// Conditionally load the Popover API polyfill only when native support is missing.
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {
    // Graceful fallback: the menu list remains accessible inline or via CSS if offline.
  });
}

(() => {
  const header = document.querySelector(".site-header");
  const inner = header?.querySelector(".header-inner");
  const menu = document.getElementById("site-menu");

  if (!header || !inner || !menu) {
    return;
  }

  let isWide = false;
  let lastCollapsedWidth = 0;

  const syncHeaderLayout = () => {
    const currentWidth = header.getBoundingClientRect().width;

    // Avoid layout thrashing while collapsed unless the header grew.
    if (!isWide && currentWidth <= lastCollapsedWidth && lastCollapsedWidth > 0) {
      return;
    }

    const wasOpen = !isWide && menu.matches(":popover-open");

    header.classList.add("is-measuring");
    header.classList.add("is-wide");
    menu.removeAttribute("popover");

    const fitsInline = inner.scrollWidth <= inner.clientWidth;

    if (fitsInline) {
      isWide = true;
      lastCollapsedWidth = 0;
    } else {
      isWide = false;
      lastCollapsedWidth = currentWidth;
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");

      if (wasOpen && typeof menu.showPopover === "function") {
        try {
          menu.showPopover();
        } catch {
          // Ignore if polyfill has not finished upgrading the element yet.
        }
      }
    }

    requestAnimationFrame(() => {
      header.classList.remove("is-measuring");
    });
  };

  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(syncHeaderLayout);
    observer.observe(header);
    observer.observe(menu);
  } else {
    window.addEventListener("resize", syncHeaderLayout);
  }

  // Close the collapsed popover if a navigation link is activated on the same page.
  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || isWide) {
      return;
    }
    if (typeof menu.hidePopover === "function" && menu.matches(":popover-open")) {
      menu.hidePopover();
    }
  });

  syncHeaderLayout();
})();
