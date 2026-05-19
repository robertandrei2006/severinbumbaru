
//  LOCAL STORAGE
function getSesizari() {
    try {
        const data = JSON.parse(localStorage.getItem('sesizari'));
        return Array.isArray(data) ? data : [];
    } catch (e) {
        localStorage.removeItem('sesizari');
        return [];
    }
}
function setSesizari(data) {
    localStorage.setItem('sesizari', JSON.stringify(data));
}

//  Date demo initiale

function initDemo() {
    if (getSesizari().length === 0) {
        const demo = [
            {
                id: 'SES-001', nume: 'Ion Popescu', email: 'ion@demo.ro', tel: '0721000001',
                categorie: 'Gropi si carosabil', adresa: 'Str. Unirii nr. 5, langa intersectie',
                descriere: 'Groapa adanca de aproximativ 30cm care prezinta pericol pentru masini si pietoni. Exista de peste 2 saptamani.',
                status: 'rezolvat', data: '2025-01-10', feedback: 'Echipa a intervenit si a reparat carosabilul. Lucrarea a fost finalizata.',
                istoric: [{ status: 'nou', data: '2025-01-10' }, { status: 'preluat', data: '2025-01-11' }, { status: 'rezolvat', data: '2025-01-13' }]
            },
            {
                id: 'SES-002', nume: 'Maria Ionescu', email: 'maria@demo.ro', tel: '',
                categorie: 'Iluminat public', adresa: 'Bd. Republicii nr. 22, stalp numarul 14',
                descriere: 'Stalpul de iluminat este stins de o saptamana. Zona este periculoasa noaptea, mai ales pentru pietoni.',
                status: 'preluat', data: '2025-01-14', feedback: 'Echipa electrica a constatat defectiunea. Piesa de schimb a fost comandata.',
                istoric: [{ status: 'nou', data: '2025-01-14' }, { status: 'preluat', data: '2025-01-15' }]
            },
            {
                id: 'SES-003', nume: 'Andrei Dumitrescu', email: 'andrei@demo.ro', tel: '0722000003',
                categorie: 'Gunoi si salubritate', adresa: 'Parc Central, zona de langa lac',
                descriere: 'Gramada mare de gunoi abandonat langa lac. Exista saci, mobila veche si deseuri menajere.',
                status: 'nou', data: '2025-01-16', feedback: '',
                istoric: [{ status: 'nou', data: '2025-01-16' }]
            },
        ];
        setSesizari(demo);
    }
}

//  NAV

let paginaCurenta = 'acasa';



function navigheaza(pagina) {
    if (pagina === 'dashboard') {
        const isLogged = sessionStorage.getItem('isLoggedIn') === 'true';
        if (!isLogged) {
            pagina = 'login';
        }
    } else if (pagina === 'login') {
        if (sessionStorage.getItem('isLoggedIn') === 'true') {
            pagina = 'dashboard';
        }
    }
    document.querySelectorAll('.pagina').forEach(p => p.classList.remove('activa'));
    document.querySelectorAll('nav a').forEach(a => {
        a.classList.remove('activ');
        a.removeAttribute('aria-current');
    });
    const sectiuneNoua = document.getElementById('pagina-' + pagina);
    if (sectiuneNoua) {
        sectiuneNoua.classList.add('activa');
    } else {
        console.error('Eroare: Nu am gasit in HTML sectiunea cu id="pagina-' + pagina + '"');
        return;
    }
    let idNav = (pagina === 'login') ? 'dashboard' : pagina;
    const navLink = document.getElementById('nav-' + idNav);
    if (navLink) {
        navLink.classList.add('activ');
        navLink.setAttribute('aria-current', 'page');
    }

    paginaCurenta = pagina;
    anuntaLive('Pagina ' + pagina + ' incarcata');

    if (pagina === 'acasa') redareAcasa();
    if (pagina === 'status') filtreazaSesizari();
    if (pagina === 'dashboard') redareDashboard('toate');

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

//  HOME

function redareAcasa() {
    const sesizari = getSesizari();
    const total = sesizari.length;
    const rezolvate = sesizari.filter(s => s.status === 'rezolvat').length;
    const inLucru = sesizari.filter(s => s.status === 'preluat').length;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-rezolvate').textContent = rezolvate;
    document.getElementById('stat-in-lucru').textContent = inLucru;

    const lista = document.getElementById('lista-publica');
    const ultimele = [...sesizari].reverse().slice(0, 5);

    if (ultimele.length === 0) {
        lista.innerHTML = '<div class="empty-state"><span class="empty-icon">📭</span><p>Nu exista sesizari inregistrate inca.</p></div>';
        return;
    }

    lista.innerHTML = ultimele.map(s => cardRaport(s, false)).join('');
}

function selecteazaCategorie(cat) {
    navigheaza('raporteaza');
    setTimeout(() => {
        document.getElementById('categorie').value = cat;
    }, 50);
}

//  FORMULAR RAPORT

document.getElementById('foto').addEventListener('change', function () {
    const preview = document.getElementById('preview-foto');
    preview.innerHTML = '';
    Array.from(this.files).forEach(file => {
        const reader = new FileReader();
        reader.onload = e => {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.style.cssText = 'width:80px;height:80px;object-fit:cover;border-radius:8px;border:1px solid var(--gri-border);';
            img.alt = 'Previzualizare fotografie: ' + file.name;
            preview.appendChild(img);
        };
        reader.readAsDataURL(file);
    });
});

function resetForm() {
    document.getElementById('succes-raport').style.display = 'none';
    document.getElementById('preview-foto').innerHTML = '';
    document.querySelectorAll('#raporteaza .eroare').forEach(e => e.classList.remove('vizibil'));
    document.querySelectorAll('#raporteaza [aria-invalid]').forEach(e => e.removeAttribute('aria-invalid'));
}

document.getElementById('form-raporteaza').addEventListener('submit', async function (e) {
    e.preventDefault();
    let valid = true;

    function valideaza(id, errId, conditie) {
        const el = document.getElementById(id);
        const err = document.getElementById(errId);
        if (!conditie(el.value)) {
            el.setAttribute('aria-invalid', 'true');
            err.classList.add('vizibil');
            if (valid) { el.focus(); }
            valid = false;
        } else {
            el.removeAttribute('aria-invalid');
            err.classList.remove('vizibil');
        }
    }

    valideaza('nume', 'nume-err', v => v.trim().length >= 2);
    valideaza('email', 'email-err', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
    valideaza('categorie', 'categorie-err', v => v !== '');
    valideaza('adresa', 'adresa-err', v => v.trim().length >= 5);
    valideaza('descriere', 'descriere-err', v => v.trim().length >= 20);
    valideaza('tel', 'tel-err', v => v.trim() === '' || /^\+?\d{7,15}$/.test(v));
    valideaza('foto', 'foto-err', () => {
        const files = document.getElementById('foto').files;
        return files.length === 0 || Array.from(files).every(f => f.type.startsWith('image/'));
    });

    if (!valid) return;

    const sesizari = getSesizari();
    const id = 'SES-' + String(sesizari.length + 1).padStart(3, '0');
    const acum = new Date().toISOString().split('T')[0];

    const noua = {
        id,
        nume: document.getElementById('nume').value,
        email: document.getElementById('email').value,
        tel: document.getElementById('tel').value,
        categorie: document.getElementById('categorie').value,
        adresa: document.getElementById('adresa').value,
        descriere: document.getElementById('descriere').value,
        tel: document.getElementById('tel').value,
        foto: Array.from(document.getElementById('foto').files).map(f => URL.createObjectURL(f)),
        status: 'nou',
        scor: 0,
        upvotes: 0,
        downvotes: 0,
        data: acum,
        feedback: '',
        istoric: [{ status: 'nou', data: acum }]
    };

    sesizari.push(noua);
    setSesizari(sesizari);

    document.getElementById('succes-id').textContent = id;
    const succes = document.getElementById('succes-raport');
    succes.style.display = 'block';
    succes.focus();
    succes.setAttribute('tabindex', '-1');

    this.reset();
    document.getElementById('preview-foto').innerHTML = '';
    document.querySelectorAll('#form-raport .eroare').forEach(e => e.classList.remove('vizibil'));

    toast('Sesizarea ' + id + ' a fost inregistrata cu succes!', 'succes');
    anuntaLive('Sesizare inregistrata cu ID ' + id);
});

// PAGINA SESIZARI

function filtreazaSesizari() {
    const idFiltru = (document.getElementById('filtru-id').value || '').toLowerCase().trim();
    const sesizari = getSesizari();

    let filtrate = idFiltru
        ? sesizari.filter(s => s.id.toLowerCase().includes(idFiltru))
        : [...sesizari];

    filtrate.sort((a, b) => {
        const scorA = a.scor || 0;
        const scorB = b.scor || 0;
        return scorB - scorA; // Descrescator
    });

    const lista = document.getElementById('lista-status');

    if (filtrate.length === 0) {
        lista.innerHTML = '<div class="empty-state"><span class="empty-icon">🔍</span><p>' +
            (idFiltru ? 'Nu am gasit sesizari pentru ID-ul introdus.' : 'Nu exista sesizari inregistrate inca.') +
            '</p></div>';
        return;
    }

    lista.innerHTML = filtrate.map(s => cardRaportCuTimeline(s)).join('');
}

function cardRaportCuTimeline(s) {
    const statusLabel = { nou: '🆕 Nou', preluat: '🔄 In lucru', rezolvat: '✅ Rezolvat', respins: '✕ Respins' };
    const badgeClass = { nou: 'badge-nou', preluat: 'badge-preluat', rezolvat: 'badge-rezolvat', respins: 'badge-respins' };

    const timelineHTML = (s.istoric || []).map((item, i) => {
        const isLast = i === s.istoric.length - 1;
        const cls = isLast ? (item.status === 'rezolvat' ? 'finalizat' : 'activ') : 'finalizat';
        return `<li class="timeline-item ${cls}">
      <div class="timeline-item-titlu">${statusLabel[item.status] || item.status}</div>
      <div class="timeline-item-data">${item.data}</div>
    </li>`;
    }).join('');

    const feedbackHTML = s.feedback
        ? `<div style="margin-top:.75rem; padding:.75rem 1rem; background:var(--alb);border:1px solid var(--gri-border); border-radius:var(--raza); font-size:.875rem;">
        <strong>💬 Raspuns de la primarie:</strong><br>${s.feedback}
       </div>` : '';

    const voturiPersonale = getVoturiUtilizator();
    const votulMeu = voturiPersonale[s.id];
    // Daca am votat noi, facem butonul mai vizibil (opacity 1 vs 0.4)
    const opUp = votulMeu === 'up' ? '1' : '0.4';
    const opDown = votulMeu === 'down' ? '1' : '0.4';
    const scorAfisat = s.scor || 0;

    const widgetVot = `
        <div style="display:flex; flex-direction: column; align-items:center; background: #fff; border: 1px solid var(--gri-border); border-radius: var(--raza); padding: .25rem; min-width: 45px; box-shadow: var(--umbra);">
            <button onclick="voteaza('${s.id}', 'up')" style="background:none; border:none; cursor:pointer; font-size:1.2rem; opacity:${opUp}; transition: .2s;" title="Sustine aceasta sesizare">🔼</button>
            <span style="font-weight:bold; font-size: 1.1rem; color: var(--gri-text);">${scorAfisat}</span>
            <button onclick="voteaza('${s.id}', 'down')" style="background:none; border:none; cursor:pointer; font-size:1.2rem; opacity:${opDown}; transition: .2s;" title="Nu este o problema reala">🔽</button>
        </div>
    `;
    let bgCard = 'var(--red-bg)';
    if (s.status === 'preluat') bgCard = 'var(--galben-bg)';
    if (s.status === 'rezolvat') bgCard = 'var(--verde-bg)';

    return `<article class="card-raport" style="background-color: ${bgCard}; display: flex; gap: 1.5rem;" role="listitem">
        ${widgetVot}
        
        <div style="flex: 1;">
            <div class="card-raport-titlu">
                <span>${s.categorie}</span>
                <span class="badge ${badgeClass[s.status]}">${statusLabel[s.status]}</span>
            </div>
            <div class="card-raport-meta">
                <span>📍 ${s.adresa}</span>
                <span>📅 ${s.data}</span>
                <span>ID: ${s.id}</span>
            </div>
            <p class="card-raport-descriere">${s.descriere}</p>
            ${feedbackHTML}
        </div>

        <div style="min-width: 150px;">
            <p style="font-size:.8rem; font-weight:600; color:var(--gri-hint); margin-bottom:.75rem;">ISTORICUL SESIZARII</p>
            <ul class="timeline">${timelineHTML}</ul>
        </div>
    </article>`;
}

//  DASHBOARD

let filtruActiv = 'toate';
let sesizareSelectata = null;

function redareDashboard(filtru) {
    filtruActiv = filtru;
    const sesizari = getSesizari();

    const nouCount = sesizari.filter(s => s.status === 'nou').length;
    const lucruCount = sesizari.filter(s => s.status === 'preluat').length;
    const rezolvCount = sesizari.filter(s => s.status === 'rezolvat').length;

    document.getElementById('badge-toate').textContent = sesizari.length;
    document.getElementById('badge-noi').textContent = nouCount;
    document.getElementById('badge-lucru').textContent = lucruCount;
    document.getElementById('badge-rezolvate').textContent = rezolvCount;

    const inputId = document.getElementById('filtru-dash-id');
    const selectCat = document.getElementById('filtru-dash-categorie');

    const idCautat = inputId ? inputId.value.toLowerCase().trim() : '';
    const catCautata = selectCat ? selectCat.value : 'toate';

    let filtrate = sesizari;

    //  Filtru Status
    if (filtru !== 'toate') {
        filtrate = filtrate.filter(s => s.status === filtru);
    }

    //  Filtru ID
    if (idCautat) {
        filtrate = filtrate.filter(s => s.id.toLowerCase().includes(idCautat));
    }

    //   Filtru Categorie
    if (catCautata !== 'toate') {
        filtrate = filtrate.filter(s => s.categorie === catCautata);
    }

    const lista = document.getElementById('lista-dashboard');
    document.getElementById('nr-afisate').textContent = filtrate.length + ' sesizari afisate';

    if (filtrate.length === 0) {
        lista.innerHTML = '<div class="empty-state"><span class="empty-icon">📭</span><p>Nicio sesizare nu corespunde filtrelor selectate.</p></div>';
        return;
    }

    lista.innerHTML = [...filtrate].reverse().map(s => cardRaportDash(s)).join('');
}

function filtruDash(tip) {
    document.querySelectorAll('.sidebar-nav button').forEach(b => {
        b.classList.remove('activ');
        b.setAttribute('aria-pressed', 'false');
    });
    event.currentTarget.classList.add('activ');
    event.currentTarget.setAttribute('aria-pressed', 'true');
    redareDashboard(tip);
}

function cardRaportDash(s) {
    const statusLabel = { nou: '🆕 Nou', preluat: '🔄 In lucru', rezolvat: '✅ Rezolvat', respins: '✕ Respins' };
    const badgeClass = { nou: 'badge-nou', preluat: 'badge-preluat', rezolvat: 'badge-rezolvat', respins: 'badge-respins' };
    if (s.status === 'nou') {
        return `<article style="background-color: var(--red-bg)" class="card-raport" role="listitem"
            aria-label="Sesizare ${s.id} de la ${s.nume}, categorie ${s.categorie}">
            <div>
            <div class="card-raport-titlu">
                <span>${s.categorie}</span>
                <span class="badge ${badgeClass[s.status]}">${statusLabel[s.status]}</span>
            </div>
            <div class="card-raport-meta">
             <span>👤 ${s.nume}</span>
             <span>📍 ${s.adresa}</span>
             <span>📅 ${s.data}</span>
              <span style="font-weight:600;">ID: ${s.id}</span>
              <span style="font-weight:bold; color: var(--albastru); background: var(--albastru-bg); padding: .1rem .4rem; border-radius: 5px;">
    ⭐ Scor Comunitar: ${s.scor || 0} (${s.upvotes || 0} 🔼 / ${s.downvotes || 0} 🔽)
</span>
             </div>
              <p class="card-raport-descriere">${s.descriere}</p>
         </div>
            <div style="display:flex; margin: auto; border: 1px solid var(--gri-border); border-radius: var(--raza); flex-direction:column; gap:.5rem; align-items:flex-end;">
             <button class="btn btn-mic btn-secundar" onclick="deschideModal('${s.id}')"
               aria-label="Gestioneaza sesizarea ${s.id} de la ${s.nume}">
              Gestioneaza →
             </button>
            </div>
         </article>`;
    }
    else if (s.status === 'preluat') {
        return `<article style="background-color: var(--galben-bg)" class="card-raport" role="listitem"
            aria-label="Sesizare ${s.id} de la ${s.nume}, categorie ${s.categorie}">
            <div>
            <div class="card-raport-titlu">
                <span>${s.categorie}</span>
                <span class="badge ${badgeClass[s.status]}">${statusLabel[s.status]}</span>
            </div>
            <div class="card-raport-meta">
             <span>👤 ${s.nume}</span>
             <span>📍 ${s.adresa}</span>
             <span>📅 ${s.data}</span>
              <span style="font-weight:600;">ID: ${s.id}</span>
              <span style="font-weight:bold; color: var(--albastru); background: var(--albastru-bg); padding: .1rem .4rem; border-radius: 5px;">
    ⭐ Scor Comunitar: ${s.scor || 0} (${s.upvotes || 0} 🔼 / ${s.downvotes || 0} 🔽)
</span>
             </div>
              <p class="card-raport-descriere">${s.descriere}</p>
         </div>
            <div style="display:flex; margin: auto; border: 1px solid var(--gri-border); border-radius: var(--raza); flex-direction:column; gap:.5rem; align-items:flex-end;">
             <button class="btn btn-mic btn-secundar" onclick="deschideModal('${s.id}')"
               aria-label="Gestioneaza sesizarea ${s.id} de la ${s.nume}">
              Gestioneaza →
             </button>
            </div>
         </article>`;
    }
    else if (s.status === 'rezolvat') {
        return `<article style="background-color: var(--verde-bg )" class="card-raport" role="listitem"
            aria-label="Sesizare ${s.id} de la ${s.nume}, categorie ${s.categorie}">
            <div>
            <div class="card-raport-titlu">
                <span>${s.categorie}</span>
                <span class="badge ${badgeClass[s.status]}">${statusLabel[s.status]}</span>
            </div>
            <div class="card-raport-meta">
             <span>👤 ${s.nume}</span>
             <span>📍 ${s.adresa}</span>
             <span>📅 ${s.data}</span>
              <span style="font-weight:600;">ID: ${s.id}</span>
              <span style="font-weight:bold; color: var(--albastru); background: var(--albastru-bg); padding: .1rem .4rem; border-radius: 5px;">
    ⭐ Scor Comunitar: ${s.scor || 0} (${s.upvotes || 0} 🔼 / ${s.downvotes || 0} 🔽)
</span>
             </div>
              <p class="card-raport-descriere">${s.descriere}</p>
         </div>
            <div style="display:flex; margin: auto; border: 1px solid var(--gri-border); border-radius: var(--raza); flex-direction:column; gap:.5rem; align-items:flex-end;">
             <button class="btn btn-mic btn-secundar" onclick="deschideModal('${s.id}')"
               aria-label="Gestioneaza sesizarea ${s.id} de la ${s.nume}">
              Gestioneaza →
             </button>
            </div>
         </article>`
    }
}

// GESTIONARE SESIZARI

function deschideModal(id) {
    const sesizari = getSesizari();
    sesizareSelectata = sesizari.find(s => s.id === id);
    if (!sesizareSelectata) return;

    const s = sesizareSelectata;
    const statusLabel = { nou: '🆕 Nou', preluat: '🔄 In lucru', rezolvat: '✅ Rezolvat', respins: '✕ Respins' };
    const badgeClass = { nou: 'badge-nou', preluat: 'badge-preluat', rezolvat: 'badge-rezolvat', respins: 'badge-respins' };

    document.getElementById('modal-titlu').textContent = 'Sesizare ' + s.id;
    document.getElementById('modal-badge').innerHTML =
        `<span class="badge ${badgeClass[s.status]}">${statusLabel[s.status]}</span>`;

    document.getElementById('modal-detalii').innerHTML = `
    <div class="detaliu-rand"><h3>Cetatean</h3><dd>${s.nume}</dd></div>
    <div class="detaliu-rand"><h3>Email</h3><dd><a href="mailto:${s.email}">${s.email}</a></dd></div>
    ${s.tel ? `<div class="detaliu-rand"><h3>Telefon</h3><dd>${s.tel}</dd></div>` : ''}
    <div class="detaliu-rand"><h3>Categorie</h3><dd>${s.categorie}</dd></div>
    <div class="detaliu-rand"><h3>Adresa</h3><dd>${s.adresa}</dd></div>
    <div class="detaliu-rand"><h3>Data</h3><dd>${s.data}</dd></div>
    <div class="detaliu-rand"><h3>Descriere</h3><dd>${s.descriere}</dd></div>
    ${s.feedback ? `<div class="detaliu-rand"><dt>Feedback anterior</dt><dd>${s.feedback}</dd></div>` : ''}
  `;

    document.getElementById('modal-feedback').value = s.feedback || '';

    const overlay = document.getElementById('modal-overlay');
    overlay.classList.add('vizibil');
    document.getElementById('modal-content').focus();
    document.body.style.overflow = 'hidden';

    overlay.addEventListener('keydown', trapFocus);
}

function inchideModal(e) {
    if (e && e.target !== document.getElementById('modal-overlay') && e.type === 'click') return;
    document.getElementById('modal-overlay').classList.remove('vizibil');
    document.body.style.overflow = '';
    document.getElementById('modal-overlay').removeEventListener('keydown', trapFocus);
    sesizareSelectata = null;
}

function trapFocus(e) {
    if (e.key === 'Escape') { inchideModal(); return; }
    if (e.key !== 'Tab') return;
    const modal = document.getElementById('modal-content');
    const focusabile = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const primul = focusabile[0];
    const ultimul = focusabile[focusabile.length - 1];
    if (e.shiftKey) {
        if (document.activeElement === primul) { e.preventDefault(); ultimul.focus(); }
    } else {
        if (document.activeElement === ultimul) { e.preventDefault(); primul.focus(); }
    }
}

function schimbaStatus(statusNou) {
    if (!sesizareSelectata) return;
    const feedback = document.getElementById('modal-feedback').value.trim();
    const sesizari = getSesizari();
    const idx = sesizari.findIndex(s => s.id === sesizareSelectata.id);
    if (idx === -1) return;


    const dateEmail = {
        nume_cetatean: sesizari[idx].nume,
        email_cetatean: sesizari[idx].email,
        id_sesizare: sesizari[idx].id,
        status_nou: statusNou,
        mesaj_feedback: feedback || 'Nu a fost lasat un mesaj suplimentar.'
    };


    if (statusNou === 'respins') {
        sesizari.splice(idx, 1);
        toast('Sesizarea ' + sesizareSelectata.id + ' a fost stearsa!', 'succes');
        anuntaLive('Sesizarea ' + sesizareSelectata.id + ' a fost stearsa din sistem.');
    } else {
        sesizari[idx].status = statusNou;
        sesizari[idx].feedback = feedback;
        if (!sesizari[idx].istoric) sesizari[idx].istoric = [];
        sesizari[idx].istoric.push({ status: statusNou, data: new Date().toISOString().split('T')[0] });

        const label = { preluat: 'Preia', rezolvat: 'Rezolvat' }[statusNou];
        toast('Sesizarea ' + sesizareSelectata.id + ' a fost marcata: ' + label, 'succes');
        anuntaLive('Sesizarea ' + sesizareSelectata.id + ' actualizata la statusul ' + statusNou);
    }


    setSesizari(sesizari);


    if (typeof emailjs !== 'undefined') {
        emailjs.send('service_mboeie3', 'template_gn98v6n', dateEmail)
            .then(function (response) {
                console.log('Email trimis cu succes!', response.status, response.text);
                toast('Notificarea a fost trimisa pe email.', 'succes');
            }, function (error) {
                console.error('Eroare la trimiterea emailului...', error);
            });
    }


    document.getElementById('modal-overlay').classList.remove('vizibil');
    document.body.style.overflow = '';
    sesizareSelectata = null;


    redareDashboard(filtruActiv);
    redareAcasa();
}

// HELPERS — CARD RAPORT SIMPLU

function cardRaport(s, showBtn) {
    const statusLabel = { nou: '🆕 Nou', preluat: '🔄 In lucru', rezolvat: '✅ Rezolvat', respins: '✕ Respins' };
    const badgeClass = { nou: 'badge-nou', preluat: 'badge-preluat', rezolvat: 'badge-rezolvat', respins: 'badge-respins' };
    if (s.status === 'nou') {
        return `<article class="card-raport" style="background-color: var(--red-bg);" role="listitem"
            aria-label="Sesizare ${s.id} — ${s.categorie}">
            <div>
            <div class="card-raport-titlu">
                <span>${s.categorie}</span>
                <span class="badge ${badgeClass[s.status]}">${statusLabel[s.status]}</span>
            </div>
            <div class="card-raport-meta">
                <span>📍 ${s.adresa}</span>
                <span>📅 ${s.data}</span>
                <span>ID: ${s.id}</span>
            </div>
            <p class="card-raport-descriere">${s.descriere}</p>
            </div>
        </article>`;
    }
    else if (s.status === 'preluat') {
        return `<article class="card-raport" style="background-color: var(--galben-bg);" role="listitem"
            aria-label="Sesizare ${s.id} — ${s.categorie}">
            <div>
            <div class="card-raport-titlu">
                <span>${s.categorie}</span>
                <span class="badge ${badgeClass[s.status]}">${statusLabel[s.status]}</span>
            </div>
            <div class="card-raport-meta">
                <span>📍 ${s.adresa}</span>
                <span>📅 ${s.data}</span>
                <span>ID: ${s.id}</span>
            </div>
            <p class="card-raport-descriere">${s.descriere}</p>
            </div>
        </article>`;
    }
    else if (s.status === 'rezolvat') {
        return `<article class="card-raport" style="background-color: var(--verde-bg);" role="listitem"
            aria-label="Sesizare ${s.id} — ${s.categorie}">
            <div>
            <div class="card-raport-titlu">
                <span>${s.categorie}</span>
                <span class="badge ${badgeClass[s.status]}">${statusLabel[s.status]}</span>
            </div>
            <div class="card-raport-meta">
                <span>📍 ${s.adresa}</span>
                <span>📅 ${s.data}</span>
                <span>ID: ${s.id}</span>
            </div>
            <p class="card-raport-descriere">${s.descriere}</p>
            </div>
        </article>`;
    }
}

//  NOTIFICARI

function toast(mesaj, tip) {
    const container = document.querySelector('.toast-container');
    const t = document.createElement('div');
    t.className = 'toast' + (tip === 'succes' ? ' succes' : '');
    t.textContent = mesaj;
    t.setAttribute('role', 'status');
    container.appendChild(t);
    setTimeout(() => t.remove(), 4000);
}

// Anunt pentru screen reader
function anuntaLive(text) {
    const el = document.getElementById('anunt-live');
    el.textContent = '';
    setTimeout(() => { el.textContent = text; }, 100);
}

//  LOGIN/LOGOUT

const formLogin = document.getElementById('form-login');
if (formLogin) {
    formLogin.addEventListener('submit', function (e) {
        e.preventDefault();

        const emailInput = document.getElementById('login-email');
        const parolaInput = document.getElementById('login-parola');
        const eroareMsg = document.getElementById('login-eroare');
e
        emailInput.removeAttribute('aria-invalid');
        parolaInput.removeAttribute('aria-invalid');
        eroareMsg.classList.remove('vizibil');

        const email = emailInput.value.trim();
        const parola = parolaInput.value;

        if (email === 'admin@primarie.ro' && parola === 'parola123') {
            // Succes
            sessionStorage.setItem('isLoggedIn', 'true');
            toast('Te-ai autentificat cu succes!', 'succes');
            anuntaLive('Autentificare reusita. Se incarca panoul de administrare.');

            this.reset();
            navigheaza('dashboard');
        } else {
            // Eroare
            emailInput.setAttribute('aria-invalid', 'true');
            parolaInput.setAttribute('aria-invalid', 'true');
            eroareMsg.classList.add('vizibil');
            anuntaLive('Eroare de autentificare. Credentiale invalide.');
            emailInput.focus();
        }
    });
}

function deconectare() {
    sessionStorage.removeItem('isLoggedIn');
    toast('Ai fost deconectat.', 'succes');
    anuntaLive('Deconectare reusita. Te-am redirectionat pe pagina principala.');
    navigheaza('acasa');
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

// SIMULARE DEPARTAMENTE

function simuleazaRaspunsDepartament() {
    const selectDept = document.getElementById('modal-select-departament');
    const departament = selectDept.value;

    if (!departament) {
        toast('Te rog selecteaza un departament din lista!', 'eroare');
        return;
    }

    if (!sesizareSelectata) return;

    const idSesizareCurenta = sesizareSelectata.id;

    document.getElementById('btn-trimite-dept').style.display = 'none';
    selectDept.disabled = true;
    document.getElementById('loading-departament').style.display = 'block';

    setTimeout(() => {
        const isPozitiv = Math.random() > 0.5;
        const raspunsText = isPozitiv
            ? '✅ Am rezolvat. Problema a fost remediata pe teren.'
            : '❌ Nu exista aceasta problema / Nu tine de competenta departamentului nostru.';

        const sesizari = getSesizari();
        const idx = sesizari.findIndex(s => s.id === idSesizareCurenta);

        if (idx !== -1) {
            sesizari[idx].departament_desemnat = departament;
            sesizari[idx].raspuns_departament = raspunsText;
            setSesizari(sesizari);
        }

        toast('Departamentul a raspuns pentru sesizarea ' + idSesizareCurenta, 'succes');

        if (sesizareSelectata && sesizareSelectata.id === idSesizareCurenta) {
            sesizareSelectata.departament_desemnat = departament;
            sesizareSelectata.raspuns_departament = raspunsText;

            document.getElementById('loading-departament').style.display = 'none';

            const containerRaspuns = document.getElementById('raspuns-departament-container');
            const textRaspuns = document.getElementById('text-raspuns-departament');

            containerRaspuns.style.display = 'block';
            textRaspuns.textContent = raspunsText;
            textRaspuns.style.color = isPozitiv ? 'var(--verde)' : 'var(--rosu)';
        }

        if (typeof actualizeazaBadgeMesaje === 'function') actualizeazaBadgeMesaje();
        redareDashboard(filtruActiv);

        if (document.getElementById('view-mesaje-dept') && document.getElementById('view-mesaje-dept').style.display !== 'none') {
            if (typeof redareMesajeDept === 'function') redareMesajeDept();
        }

    }, 2000);
}
const deschideModalVechi = deschideModal;
deschideModal = function (id) {
    deschideModalVechi(id);

    const s = sesizareSelectata;
    const selectDept = document.getElementById('modal-select-departament');
    const btnTrimite = document.getElementById('btn-trimite-dept');
    const containerRaspuns = document.getElementById('raspuns-departament-container');
    const textRaspuns = document.getElementById('text-raspuns-departament');
    const loading = document.getElementById('loading-departament');

    loading.style.display = 'none';

    if (s.raspuns_departament) {
        selectDept.value = s.departament_desemnat;
        selectDept.disabled = true;
        btnTrimite.style.display = 'none';
        containerRaspuns.style.display = 'block';
        textRaspuns.textContent = s.raspuns_departament;
        textRaspuns.style.color = s.raspuns_departament.includes('✅') ? 'var(--verde)' : 'var(--rosu)';
    } else {
        selectDept.value = '';
        selectDept.disabled = false;
        btnTrimite.style.display = 'inline-flex';
        containerRaspuns.style.display = 'none';
    }
}


// DEPARTAMENTE

function arataMesajeDepartamente() {
    // Schimbam butoanele active
    document.querySelectorAll('.sidebar-nav button').forEach(b => b.classList.remove('activ'));
    document.getElementById('btn-nav-mesaje').classList.add('activ');

    // Schimbam view-ul
    document.getElementById('view-sesizari').style.display = 'none';
    document.getElementById('view-mesaje-dept').style.display = 'block';

    redareMesajeDept();
}

const filtruDashVechi = filtruDash;
filtruDash = function (tip) {
    document.getElementById('view-sesizari').style.display = 'block';
    document.getElementById('view-mesaje-dept').style.display = 'none';
    filtruDashVechi(tip);
    actualizeazaBadgeMesaje();
}

function redareMesajeDept() {
    const sesizari = getSesizari();

    const departamentCautat = document.getElementById('filtru-dept-nume').value;
    const inputId = document.getElementById('filtru-mesaje-id');
    const idCautat = inputId ? inputId.value.toLowerCase().trim() : '';

    let mesaje = sesizari.filter(s => s.raspuns_departament);

    if (departamentCautat !== 'toate') {
        mesaje = mesaje.filter(s => s.departament_desemnat === departamentCautat);
    }
    if (idCautat) {
        mesaje = mesaje.filter(s => s.id.toLowerCase().includes(idCautat));
    }

    const lista = document.getElementById('lista-mesaje-dept');

    if (mesaje.length === 0) {
        lista.innerHTML = '<div class="empty-state"><p>Nu exista mesaje de la departamente conform filtrelor selectate.</p></div>';
        return;
    }

    lista.innerHTML = [...mesaje].reverse().map(s => `
        <article class="card-raport" style="background-color: var(--alb); border-left: 5px solid var(--albastru); display:flex justify-content:space-between">
            <div>
                <div class="card-raport-titlu">ID: ${s.id} - ${s.categorie}</div>
                <div style="font-size: .85rem; color: var(--gri-hint); margin-bottom: .5rem;">Catre: <strong>${s.departament_desemnat}</strong></div>
                <p style="font-weight: 600; color: ${s.raspuns_departament.includes('✅') ? 'var(--verde)' : 'var(--rosu)'}">${s.raspuns_departament}</p>
            </div>
            <button class="btn btn-mic btn-secundar" style="margin-top: 1rem; border: var(--gri-border) .15rem solid" onclick="deschideModal('${s.id}')">Vezi detalii</button>
        </article>
    `).join('');
}

function actualizeazaBadgeMesaje() {
    const count = getSesizari().filter(s => s.raspuns_departament).length;
    const badge = document.getElementById('badge-mesaje');
    if (badge) badge.textContent = count;
}

//  SISTEM DE VOTARE

function getVoturiUtilizator() {
    return JSON.parse(localStorage.getItem('voturi_personale')) || {};
}
function setVoturiUtilizator(voturi) {
    localStorage.setItem('voturi_personale', JSON.stringify(voturi));
}

// Functia principala de vot
function voteaza(id, tipVot) {
    const sesizari = getSesizari();
    const voturiUtilizator = getVoturiUtilizator();

    const idx = sesizari.findIndex(s => s.id === id);
    if (idx === -1) return;

    const s = sesizari[idx];

    s.upvotes = s.upvotes || 0;
    s.downvotes = s.downvotes || 0;

    const votulVechi = voturiUtilizator[id];

    if (votulVechi === tipVot) {
        if (tipVot === 'up') s.upvotes--;
        if (tipVot === 'down') s.downvotes--;
        delete voturiUtilizator[id];
    } else {
        if (votulVechi === 'up') s.upvotes--;
        if (votulVechi === 'down') s.downvotes--;

        if (tipVot === 'up') s.upvotes++;
        if (tipVot === 'down') s.downvotes++;
        voturiUtilizator[id] = tipVot;
    }

    s.scor = s.upvotes - s.downvotes;

    setSesizari(sesizari);
    setVoturiUtilizator(voturiUtilizator);
    filtreazaSesizari();
}

actualizeazaBadgeMesaje();
//  INITIALIZARE

initDemo();
redareAcasa();