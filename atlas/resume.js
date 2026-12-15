// Read only the presence of a working studio record. Full validation stays in plans.js.
(() => {
  const link = document.getElementById("resumeStudio");
  if (!link) return;
  function update() {
    link.hidden = true;
    try {
      const raw = localStorage.getItem("fragmenta.studio.public.v1")
        ?? localStorage.getItem("fragmenta.studio.current.v1");
      const work = JSON.parse(raw);
      const settings = work?.settings?.studio?.public;
      if (work?.version === 1 && settings && typeof settings === "object"
          && !Array.isArray(settings) && Object.keys(settings).length) link.hidden = false;
    } catch {} // Storage blocked or damaged. Do not touch the record.
  }
  update();
  addEventListener("pageshow", update);
  addEventListener("storage", update);
})();
