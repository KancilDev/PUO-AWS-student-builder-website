(() => {
  const $=id=>document.getElementById(id);
  const tr=(en,ms)=>document.documentElement.lang==="ms"?ms:en;
  const chapters=[
    ["hero","Home","Utama","start"],
    ["mission","Mission control","Pusat kawalan","map world ipoh time badges"],
    ["journey","My learning progress","Kemajuan saya","dashboard tasks"],
    ["region-game","Region challenge","Cabaran rantau","timezone quiz geography"],
    ["about","About the chapter","Tentang kumpulan","vision puo"],
    ["activities","Activities","Aktiviti","workshop hackathon"],
    ["path","Study plan","Pelan pembelajaran","certification exam cloud practitioner"],
    ["student-rewards","Student rewards","Ganjaran pelajar","voucher credits free baucar qr"],
    ["badge-guide","Badge guide","Panduan lencana","builder center rewards streak"],
    ["learn","Interactive lab","Makmal interaktif","photo gallery s3 ec2 lambda dynamodb"],
    ["question","AWS quiz","Kuiz AWS","practice services"],
    ["library","Celestial Library","Perpustakaan Samawi","books reading lesson"],
    ["builder","Architecture builder","Pembina seni bina","diagram simulate traffic"],
    ["events","Events","Acara","meetup registration"],
    ["hall-of-fame","Hall of Fame","Dewan Kemasyhuran","achievements awards stars"],
    ["team","Core team","Pasukan teras","officers captain"],
    ["contact","Campus and location","Kampus dan lokasi","map directions whatsapp"],
    ["collaborate","Collaborate","Kerjasama","speaker proposal workshop"]
  ];
  const journey=document.createElement("section");
  journey.id="journey";
  journey.innerHTML='<div class="dial"><b></b></div><div class="journey-intro"><h3></h3><small></small><a></a></div><div class="journey-links"></div>';
  document.querySelector(".mc-stats").after(journey);
  const search=$("find-chapter");
  function progress(){
    const stats=[
      ["path",tr("Study tasks","Tugasan"),document.querySelectorAll(".route input:checked").length,3],
      ["library",tr("Books explored","Buku diterokai"),[...$("books").querySelectorAll("small")].filter(n=>n.textContent.includes("✓")).length,3],
      ["region-game",tr("Regions matched","Rantau dipadankan"),Number($("region-game").dataset.mastered)||0,6],
      ["medals",tr("Badges earned","Lencana diperoleh"),$("medals").querySelectorAll(".earned").length,3]
    ];
    const count=stats.reduce((n,s)=>n+s[2],0);
    const total=stats.reduce((n,s)=>n+s[3],0);
    journey.querySelector(".dial").style.setProperty("--angle",(360*count/total)+"deg");
    journey.querySelector("b").textContent=Math.round(100*count/total)+"%";
    journey.querySelector("h3").textContent=tr("My learning progress","Kemajuan saya");
    journey.querySelector("small").textContent=count+" / "+total+tr(" milestones on this device"," pencapaian pada peranti ini");
    const next=stats.find(s=>s[2]<s[3]);
    const link=journey.querySelector(".journey-intro a");
    link.href="#"+(next?next[0]:"builder");
    link.textContent=(next?tr("Continue · ","Teruskan · ")+next[1]:tr("Design another project","Reka projek lain"))+" →";
    const links=journey.querySelector(".journey-links");
    stats.forEach(([id,label,n,max],i)=>{
      const a=links.children[i]||document.createElement("a");
      if(!a.parentNode){
        a.href="#"+id;
        a.innerHTML="<span></span><strong></strong><i></i>";
        links.append(a);
      }
      a.firstChild.textContent=label;
      a.querySelector("strong").textContent=n+" / "+max;
      a.style.setProperty("--filled",100*n/max+"%");
      a.classList.toggle("complete",n===max);
    });
  }
  const observer=new MutationObserver(progress);
  observer.observe($("region-game"),{attributes:true,attributeFilter:["data-mastered"]});
  observer.observe($("medals"),{subtree:true,attributes:true,attributeFilter:["class"]});
  observer.observe($("books"),{subtree:true,childList:true,characterData:true});
  document.querySelector(".route").addEventListener("change",progress);
  window.addEventListener("pageshow",progress);

  const dialog=document.createElement("dialog");
  dialog.id="chapter-search";
  dialog.setAttribute("aria-labelledby","search-heading");
  dialog.innerHTML='<div><strong id="search-heading"></strong><button type="button">×</button></div><input type="search" autocomplete="off"><nav></nav><small></small>';
  document.body.append(dialog);
  const field=dialog.querySelector("input");
  const list=dialog.querySelector("nav");
  const close=dialog.querySelector("button");
  let resume="";
  try{resume=localStorage.getItem("puo.resume")||""}catch{}
  const remember=()=>{
    const visible=chapters.filter(([id])=>{
      if(id==="hero")return false;
      const box=$(id).getBoundingClientRect();
      return box.top<innerHeight*.58 && box.bottom>innerHeight*.25;
    });
    if(visible.length){
      resume=visible.at(-1)[0];
      try{localStorage.setItem("puo.resume",resume)}catch{}
    }
  };
  let timer;
  window.addEventListener("scroll",()=>{
    clearTimeout(timer);
    timer=setTimeout(remember,650);
  },{passive:true});
  function results(){
    const query=field.value.toLowerCase().trim();
    list.replaceChildren();
    const matches=chapters.filter(row=>query.split(/\s+/).every(term=>row.join(" ").toLowerCase().includes(term)));
    if(!query)matches.sort((a,b)=>Number(b[0]===resume)-Number(a[0]===resume));
    for(const [id,en,ms] of matches){
      const a=document.createElement("a");
      a.href="#"+id;
      a.textContent=(!query&&id===resume?tr("Resume · ","Sambung · "):"")+tr(en,ms);
      a.onclick=()=>dialog.close();
      list.append(a);
    }
    if(!matches.length)list.textContent=tr("No match. Try quiz, events or S3.","Tiada hasil. Cuba kuiz, acara atau S3.");
    list.scrollTop=0;
  }
  function labels(){
    progress();
    search.title=tr("Search chapters","Cari bab")+" (Ctrl + K)";
    search.setAttribute("aria-label",tr("Search chapters","Cari bab"));
    $("search-heading").textContent=tr("Explore the chapter","Terokai kumpulan");
    close.setAttribute("aria-label",tr("Close search","Tutup carian"));
    field.placeholder=tr("Labs, vouchers, events…","Makmal, baucar, acara…");
    field.setAttribute("aria-label",tr("Search","Cari"));
    dialog.querySelector("small").textContent=tr("↑ ↓ Navigate   ·   Enter Open   ·   Esc Close","↑ ↓ Pilih   ·   Enter Buka   ·   Esc Tutup");
  }
  function open(){
    if(document.querySelector("dialog[open]"))return;
    if($("navToggle").getAttribute("aria-expanded")==="true")$("navToggle").click();
    field.value="";
    results();
    dialog.showModal();
    field.focus();
  }
  search.onclick=open;
  close.onclick=()=>dialog.close();
  field.oninput=results;
  dialog.onkeydown=e=>{
    if(e.key==="Enter"&&e.target===field)list.firstElementChild?.click();
    if(!["ArrowUp","ArrowDown"].includes(e.key))return;
    e.preventDefault();
    const row=document.activeElement;
    const target=row.parentElement===list?
      (e.key==="ArrowDown"?row.nextElementSibling:row.previousElementSibling):
      (e.key==="ArrowDown"?list.firstElementChild:list.lastElementChild);
    (target||field).focus();
  };
  document.addEventListener("keydown",e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&!e.altKey){
      e.preventDefault();
      open();
    }
  });
  document.addEventListener("chapter-language",labels);
  labels();
})();
