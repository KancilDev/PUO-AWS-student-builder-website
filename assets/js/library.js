(() => {
  const library=document.getElementById('library');
  const shelf=library.querySelector('#books');
  const reader=library.querySelector('dialog');
  const tracks=[...document.querySelectorAll('.route > div > a:first-child')];
  const key='puo.library.v1';
  let saved=true,marks=0;
  try {marks=Number(localStorage.getItem(key)) & 7} catch {saved=false}
  const text=(en,ms)=>document.documentElement.lang==='ms'?ms:en;
  const books=[
    ['✧','#services',
      ['Cloud basics','A club wants to publish a photo gallery. Use Amazon S3 to store files as objects. Use Amazon EC2 when you need a virtual machine with control over the operating system.','Which service should keep the original photos?','Amazon S3. Save each image under a unique key in a bucket. Enable versioning if the club needs to recover older edits.','Compare services'],
      ['Asas awan','Kelab anda mahu menerbitkan galeri foto. Amazon S3 menyimpan fail sebagai objek. Amazon EC2 menyediakan mesin maya jika anda perlu mengawal sistem pengendalian.','Perkhidmatan mana yang sesuai untuk foto asal?','Amazon S3. Simpan setiap imej dengan kunci unik dalam baldi. Aktifkan versi untuk memulihkan suntingan lama.','Bandingkan perkhidmatan']],
    ['⌘','#builder',
      ['Design','Trace one upload. S3 stores the photo, Lambda creates a thumbnail and DynamoDB records the caption and object key. Separate the original files from the generated thumbnails.','Why might a thumbnail trigger another resize?','If every upload triggers Lambda, its own output can start the process again. Filter events to the originals/ prefix and write results to thumbnails/.','Draw the architecture'],
      ['Reka bentuk','Jejaki satu muat naik. S3 menyimpan foto, Lambda menghasilkan imej kecil dan DynamoDB merekodkan kapsyen serta kunci objek. Asingkan foto asal daripada imej kecil.','Mengapa imej kecil boleh mencetuskan proses yang sama?','Jika setiap muat naik mencetuskan Lambda, hasilnya juga boleh mencetuskan fungsi itu. Tapis peristiwa dengan awalan originals/ dan simpan hasil dalam thumbnails/.','Lukis seni bina']],
    ['✵','#question',
      ['Code','An upload event can arrive more than once. Build a Lambda function that produces the same result if it handles the same event again. This property is called idempotency.','How can two deliveries avoid creating two gallery entries?','Use the original object key and version as a stable identifier. Write the gallery entry only if that identifier is absent.','Try the quiz'],
      ['Kod','Peristiwa muat naik boleh diterima lebih daripada sekali. Bina fungsi Lambda yang memberikan hasil sama apabila memproses peristiwa yang sama sekali lagi.','Bagaimana kita mengelakkan entri galeri berganda?','Gunakan kunci objek asal dan versinya sebagai pengecam tetap. Simpan entri hanya jika pengecam itu belum wujud.','Cuba kuiz']]
  ];
  function update(){
    const total=books.filter((_,i)=>marks & (1<<i)).length;
    [...shelf.children].forEach((button,i)=>{
      button.querySelector('small').textContent=['I','II','III'][i]+(marks & (1<<i)?' ✓':'');
    });
    const ranks=text(['Find a hidden answer','Lantern Keeper','Star Reader','Celestial Archivist'],['Cari jawapan tersembunyi','Penjaga Tanglung','Pembaca Bintang','Arkivis Samawi']);
    library.querySelector('#library-progress').textContent='✦  '+total+' / 3 · '+ranks[total]+' · '+(saved?text('Saved in this browser','Disimpan dalam pelayar ini'):text('This session only','Sesi ini sahaja'));
  }
  function open(i){
    const book=books[i],copy=book[text(2,3)];
    const page=reader.querySelector('article');
    page.innerHTML='<h3 id="volume-title"></h3><p></p><details><summary></summary><p></p><strong role="status"></strong></details><a></a><a target="_blank" rel="noopener"></a>';
    page.querySelector('h3').textContent=tracks[i].textContent.replace('↗','').trim();
    const [lesson,answer]=page.querySelectorAll('p');
    lesson.textContent=copy[1];
    page.querySelector('summary').textContent=copy[2];
    answer.textContent=copy[3];
    const [practice,official]=page.querySelectorAll('a');
    practice.textContent=copy[4]+' ↓';
    practice.href=book[1];
    practice.onclick=()=>reader.close();
    official.href=tracks[i].href;
    official.textContent=text('AWS certification guide ↗','Panduan pensijilan AWS ↗');
    page.querySelector('details').ontoggle=e=>{
      if(!e.target.open)return;
      marks|=1<<i;
      try {localStorage.setItem(key,String(marks))}catch{saved=false}
      update();
      page.querySelector('strong').textContent=library.querySelector('#library-progress').textContent;
    };
    reader.showModal();
    reader.scrollTop=0;
  }
  function translate(){
    document.querySelector('.shortcuts a[href="#library"]').textContent=text('Celestial Library','Perpustakaan Samawi');
    library.querySelector('#library-label').textContent=text('AWS  ·  FIELD GUIDES','AWS  ·  PANDUAN');
    library.querySelector('h2').textContent=text('The Celestial Library','Perpustakaan Samawi');
    library.querySelector('#library-intro').textContent=text('Choose a book. Explore a cloud concept and uncover a hidden answer in each volume.','Pilih buku. Terokai konsep awan dan cari jawapan tersembunyi dalam setiap jilid.');
    reader.querySelector('button').setAttribute('aria-label',text('Close book','Tutup buku'));
    shelf.replaceChildren();
    books.forEach((book,i)=>{
      const button=document.createElement('button');
      button.style.setProperty('--delay',-i*1.3+'s');
      button.innerHTML='<span class=cover><small></small><b aria-hidden=true>'+book[0]+'</b><span></span></span>';
      button.querySelector('.cover span').textContent=book[text(2,3)][0];
      button.onclick=()=>open(i);
      shelf.append(button);
    });
    update();
  }
  for(let i=0;i<32;i++){
    const spark=document.createElement('i');
    spark.style.cssText='--delay:-'+(i*5/32)+'s;--x:'+(Math.random()-.5)*33+'vw;--y:-'+(4+Math.random()*14)+'vw';
    library.querySelector('.library-art').append(spark);
  }
  document.addEventListener('chapter-language',translate);
  translate();
  library.hidden=false;
  new IntersectionObserver(([entry])=>library.classList.toggle('in-view',entry.isIntersecting)).observe(library);
})();
