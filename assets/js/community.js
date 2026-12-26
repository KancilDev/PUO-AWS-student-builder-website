(() => {
  const $ = id => document.getElementById(id);
  const projects = [...document.querySelectorAll(".index button")];
  projects.forEach(button => button.onclick = () => {
    projects.forEach(item => {
      item.setAttribute("aria-pressed", item === button);
      $(item.getAttribute("aria-controls")).hidden = item !== button;
    });
  });

  const tasks = [...$("path").querySelectorAll("input")];
  function progress() {
    const count = tasks.filter(t => t.checked).length;
    $("path").querySelector("progress").value = count;
    $("path").querySelector("output").textContent = count + " / " + tasks.length;
  }
  tasks.forEach((task,i) => {
    const key = "puo-study-" + i;
    try { task.checked = localStorage.getItem(key) === "1"; } catch {}
    task.onchange = () => {
      progress();
      try { localStorage.setItem(key, task.checked ? "1" : "0"); } catch {}
    };
  });
  progress();

  const form = $("proposal"), draft = $("draft");
  const message = draft.querySelector("textarea"), status = draft.querySelector("output");
  form.oninput = () => { draft.hidden = true; status.textContent = ""; };
  form.onsubmit = event => {
    event.preventDefault();
    const who = form.elements.who.value.trim(), idea = form.elements.idea.value.trim();
    if (!idea) return form.elements.idea.focus();
    message.value = document.documentElement.lang === "ms"
      ? "Salam AWS Student Builders PUO! Saya " + who + ". Cadangan kerjasama saya\n\n" + idea
      : "Hi AWS Student Builders PUO! I’m " + who + ". I’d like to propose a collaboration.\n\n" + idea;
    draft.hidden = false;
    message.focus();
  };
  draft.querySelector("button").onclick = async () => {
    try {
      await navigator.clipboard.writeText(message.value);
      status.textContent = "Copied. Paste into WhatsApp.";
    } catch {
      message.select();
      status.textContent = "Copy the selected message manually.";
    }
  };

  const dialog = $("certificate"), name = dialog.querySelector("input");
  $("record").onclick = () => { dialog.showModal(); name.focus(); };
  name.oninput = () => {
    $("recipient").textContent = name.value.trim();
    $("print-record").disabled = !name.value.trim();
  };
  $("print-record").onclick = () => window.print();

  for (const link of document.querySelectorAll(".partner-grid a")) {
    const caption = document.createElement("span");
    caption.className = "partner-info";
    caption.textContent = ({kd:"Developer community",wazuh:"Security monitoring",hackviser:"Security training",kiro:"AI development tools"})[link.className];
    link.append(caption);
  }
  document.addEventListener("keydown", e => {
    if(e.key === "Escape" && $("siteHeader").classList.contains("menu-open")){
      $("navToggle").click();
      $("navToggle").focus();
    }
  });
  const reading = $("reading");
  let pending = false;
  function update(){
    if(pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const height = document.documentElement.scrollHeight - innerHeight;
      reading.style.transform = "scaleX(" + Math.min(1, Math.max(0, scrollY / Math.max(height,1))) + ")";
    });
  }
  new ResizeObserver(update).observe(document.body);
  window.addEventListener("scroll",update,{passive:true});
})();
