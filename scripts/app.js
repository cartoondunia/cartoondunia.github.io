(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches === false;

  // 1. Scroll reveal IntersectionObserver fallback (when animation-timeline: view() is unsupported)
  const supportsViewTimeline =
    typeof CSS !== "undefined" &&
    CSS.supports("(animation-timeline: view()) and (animation-range: entry)");

  if (!supportsViewTimeline && !prefersReducedMotion) {
    document.documentElement.classList.add("js-reveal-fallback");
    const items = document.querySelectorAll(".reveal-item");
    if ("IntersectionObserver" in window && items.length > 0) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12 }
      );
      items.forEach((el) => io.observe(el));
    } else {
      items.forEach((el) => el.classList.add("is-visible"));
    }
  }

  // 2. Animated Live Counters
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length > 0 && !prefersReducedMotion && "IntersectionObserver" in window) {
    const animateCounter = (el) => {
      const target = Number(el.getAttribute("data-count") || "0");
      const suffix = el.getAttribute("data-suffix") || "";
      const start = performance.now();
      const duration = 1100;

      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(target * eased);
        el.textContent = current.toLocaleString("en-IN") + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const counterObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  // 3. Interactive Hero Phone Showcase with accessible Pause/Play toggle
  const phoneImg = document.getElementById("hero-phone-img");
  const phoneScreen = document.getElementById("hero-phone-screen");
  const screenTabs = Array.from(document.querySelectorAll("[data-screen-src]"));
  const toggleBtn = document.getElementById("showcase-toggle-btn");

  if (phoneImg && phoneScreen && screenTabs.length > 0) {
    let activeIdx = 0;
    let isAutoPlaying = !prefersReducedMotion;
    let timerId = null;

    const selectScreen = (idx) => {
      activeIdx = idx;
      const btn = screenTabs[idx];
      const nextSrc = btn.getAttribute("data-screen-src");
      const nextAlt = btn.getAttribute("data-screen-alt");
      screenTabs.forEach((t, i) => t.setAttribute("aria-selected", i === idx ? "true" : "false"));

      phoneScreen.classList.add("is-switching");
      window.setTimeout(() => {
        if (nextSrc) phoneImg.setAttribute("src", nextSrc);
        if (nextAlt) phoneImg.setAttribute("alt", nextAlt);
        phoneScreen.classList.remove("is-switching");
      }, 150);
    };

    const startCycle = () => {
      if (timerId) window.clearInterval(timerId);
      if (!isAutoPlaying) return;
      timerId = window.setInterval(() => {
        selectScreen((activeIdx + 1) % screenTabs.length);
      }, 3600);
    };

    screenTabs.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        selectScreen(idx);
        startCycle();
      });
    });

    if (toggleBtn) {
      const updateToggleLabel = () => {
        toggleBtn.textContent = isAutoPlaying ? "Pause Preview" : "Play Preview";
      };
      updateToggleLabel();
      toggleBtn.addEventListener("click", () => {
        isAutoPlaying = !isAutoPlaying;
        updateToggleLabel();
        if (isAutoPlaying) {
          startCycle();
        } else if (timerId) {
          window.clearInterval(timerId);
          timerId = null;
        }
      });
    }

    startCycle();
  }

  // 4. Accessible Pause/Play control for scrolling Show Marquee
  const marqueeWrap = document.getElementById("marquee-wrap");
  const marqueeBtn = document.getElementById("marquee-toggle-btn");
  if (marqueeWrap && marqueeBtn) {
    let marqueePaused = prefersReducedMotion;
    const syncMarquee = () => {
      marqueeWrap.classList.toggle("is-paused", marqueePaused);
      marqueeBtn.textContent = marqueePaused ? "Play Shows" : "Pause Shows";
    };
    syncMarquee();
    marqueeBtn.addEventListener("click", () => {
      marqueePaused = !marqueePaused;
      syncMarquee();
    });
  }

  // 5. Interactive Show Explorer Filter & Search
  const filterBtns = Array.from(document.querySelectorAll("[data-cat-filter]"));
  const searchInput = document.getElementById("show-search-input");
  const showCards = Array.from(document.querySelectorAll("[data-show-card]"));
  const countLabel = document.getElementById("show-filter-count");

  if (showCards.length > 0) {
    let currentCat = "all";

    const applyFilter = () => {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      let visible = 0;

      for (const card of showCards) {
        const cardCat = card.getAttribute("data-show-cat") || "";
        const searchText = (card.getAttribute("data-show-text") || "").toLowerCase();
        const matchesCat = currentCat === "all" || cardCat === currentCat;
        const matchesQuery = !q || searchText.includes(q);
        const show = matchesCat && matchesQuery;
        card.style.display = show ? "" : "none";
        if (show) visible += 1;
      }

      if (countLabel) {
        countLabel.textContent = `Showing ${visible} cartoon ${visible === 1 ? "series" : "series"}`;
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentCat = btn.getAttribute("data-cat-filter") || "all";
        filterBtns.forEach((b) =>
          b.setAttribute("aria-pressed", b === btn ? "true" : "false")
        );
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }
  }
})();
