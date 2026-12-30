function calculateReadingProgress(scrollY, maxScroll) {
  if (!Number.isFinite(maxScroll) || maxScroll <= 0) return 0;
  return Math.min(1, Math.max(0, scrollY / maxScroll));
}

(function () {
  if (typeof document === "undefined" || typeof window === "undefined") return;

  const readingPage = document.querySelector(".case-page, .doc-page, .reader, .page-main");
  if (!readingPage) return;
  const resource=window.location?.pathname.match(/\/(docs|cases)\/([a-z0-9-]+)\.html$/);
  if (resource) {
    const marker=import('./achievement-events.js?v=rf85c5909055d').then(m=>m.bindMilestone()).catch(()=>()=>{});
    for (const feedback of readingPage.querySelectorAll('.reader-study-feedback')) {
      feedback.addEventListener('toggle',()=>{
        if (feedback.open) void marker.then(mark=>mark(resource[1]+':'+resource[2]));
      });
    }
  }

  const track = document.createElement("div");
  track.className = "reading-progress";
  track.setAttribute("aria-hidden", "true");

  const fill = document.createElement("span");
  fill.className = "reading-progress__fill";
  track.appendChild(fill);
  document.body.appendChild(track);

  let framePending = false;

  function updateProgress() {
    framePending = false;
    const documentHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
    const maxScroll = Math.max(0, documentHeight - window.innerHeight);
    fill.style.transform = "scaleX(" + calculateReadingProgress(window.scrollY, maxScroll) + ")";
  }

  function scheduleUpdate() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(updateProgress);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  window.addEventListener("load", scheduleUpdate, { once: true });
  // Feedback and late-loading content can change the scroll range at rest.
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(scheduleUpdate).observe(document.body);
  } else {
    readingPage.addEventListener?.("toggle", scheduleUpdate, true);
  }
  updateProgress();
})();
