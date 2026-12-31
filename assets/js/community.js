(() => {
  const $ = id => document.getElementById(id);
  const tasks = [...$("path").querySelectorAll("input")];
  function progress(earned = false) {
    const count = tasks.filter(t => t.checked).length;
    const meter = $("path").querySelector("progress");
    meter.value = count;
    $("path").querySelector("output").textContent = count + " / " + tasks.length;
    const done = count === tasks.length;
    $("path").classList.toggle("study-complete",done);
    $("study-result").textContent = done ? "Mission accomplished!" : "";
    const row = meter.parentElement;
    meter.getAnimations().forEach(a => a.cancel());
    row.querySelectorAll("i").forEach(spark => spark.remove());
    if (!earned || !document.body.classList.contains("running") ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    meter.animate([{filter:"drop-shadow(0 0 8px #ffb43b)"},{filter:"none"}],650);
    if (!done) return;
    for (let i=0;i<32;i++) {
      const spark = document.createElement("i");
      spark.style.left = (5 + Math.random()*90) + "%";
      row.append(spark);
      const rise = spark.animate([
        {transform:"translateY(0)", opacity:0},
        {opacity:1, offset:.16},
        {transform:"translate("+ (Math.random()*80-40) +"px,-"+ (55+Math.random()*105) +"px)",opacity:0}
      ],{duration:1000+Math.random()*750,delay:Math.random()*320});
      rise.onfinish = () => spark.remove();
    }

  }
  tasks.forEach((task,i) => {
    const key = "puo-study-" + i;
    try { task.checked = localStorage.getItem(key) === "1"; } catch {}
    task.onchange = () => {
      progress(task.checked);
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
    caption.textContent = ({kd:"Developer community",wazuh:"Security monitoring",hackviser:"Security training",kiro:"AI development tools",boxcompute:"AI agents",rekt:"Software · Cloud · AI"})[link.className];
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
