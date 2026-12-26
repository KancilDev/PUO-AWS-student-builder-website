(() => {
  const root=document.documentElement;
  try { if(localStorage.puoTheme==="light") root.dataset.theme="light"; } catch {}
  document.addEventListener("DOMContentLoaded",()=>{
    const toggle=document.createElement("button");
    toggle.className="theme-toggle";
    document.querySelector(".nav-actions").prepend(toggle);
    function label(){
      const dark=root.dataset.theme==="dark";
      toggle.textContent=dark?"☀":"☾";
      toggle.title=dark?"Switch to light mode":"Switch to dark mode";
      toggle.setAttribute("aria-label",toggle.title);
    }
    label();
    toggle.onclick=()=>{
      function switchTheme(){
        root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";
        try {localStorage.puoTheme=root.dataset.theme;}catch{}
        label();
        document.dispatchEvent(new Event("palette"));
      }
      if(document.startViewTransition && document.body.classList.contains("running"))
        document.startViewTransition(switchTheme);
      else switchTheme();
    };
  });
})();
