(() => {
  const button = document.getElementById("language");
  const originals = new WeakMap();
  const dictionary = window.chapterMalay;
  let ms = false;
  try { ms = localStorage.puoLanguage === "ms"; } catch {}
  const skip = "script,style,svg,noscript,#board,#palette,#tracks,#saved-projects,#recipient,#language,textarea";
  function translate(node) {
    if (!node.parentElement || node.parentElement.closest(skip)) return;
    const saved = originals.get(node);
    if (saved && saved.translation === node.data) {
      if (!ms) node.data = saved.original;
      return;
    }
    if (!ms) return;
    const original = node.data;
    const key = original.trim().replace(/\s+/g," ");
    const value = dictionary[key] ||
      key.replace(/^(\d+) blocks · (\d+) connections$/, "$1 blok · $2 sambungan")
         .replace(/^(\d+) entries$/, "$1 entri")
         .replace(/^(\d+) of (\d+) entries$/, "$1 daripada $2 entri")
         .replace(/^Explore (Amazon|AWS) (.*) ↗$/, "Terokai $1 $2 ↗");
    if (key === value) return;
    const translation = original.replace(original.trim(), () => value);
    originals.set(node,{original, translation});
    node.data = translation;
  }
  function walk(root) {
    if (root.nodeType === Node.TEXT_NODE) return translate(root);
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(skip)) return;
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) translate(walker.currentNode);
  }
  const observer = new MutationObserver(records => {
    for(const record of records) {
      if(record.type === "characterData") translate(record.target);
      else record.addedNodes.forEach(walk);
    }
  });
  function apply() {
    observer.disconnect();
    document.documentElement.lang = ms ? "ms" : "en";
    button.textContent = ms ? "EN" : "BM";
    button.lang = ms ? "en" : "ms";
    button.setAttribute("aria-label",ms ? "English" : "Bahasa Melayu");
    walk(document.body);
    document.getElementById("find-service").placeholder = ms ? "Cari nama atau akronim" : "Search by name or acronym";
    if(ms) observer.observe(document.body,{childList:true,characterData:true,subtree:true});
    document.dispatchEvent(new Event("chapter-language"));
  }
  button.onclick = () => {
    ms = !ms;
    try { localStorage.puoLanguage = ms ? "ms" : "en"; } catch {}
    apply();
  };
  apply();
})();
