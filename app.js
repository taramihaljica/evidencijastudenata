// 1) Hvatamo elemente
//nadji mi elemnt iz htmla koji ima ovaj id da mogu da mu citam vrednost i reagujem na klik
//documnent je ceo html
const imeEl = document.getElementById("ime"); //imeEl je input polje iz forme ono sto unosim
const prezimeEl = document.getElementById("prezime");
const indeksEl = document.getElementById("indeks");
const prosekEl = document.getElementById("prosek");
const godinaUnosEl = document.getElementById("godinaUnos");

const btnDodaj = document.getElementById("btnDodaj");
const tabelaTelo = document.getElementById("tabelaTelo");

const filterGodinaEl = document.getElementById("godina");
const filterMinProsekEl = document.getElementById("minprosek");

const btnFilterGodina = document.getElementById("btnFilterGodina");
const btnFilterProsek = document.getElementById("btnFilterProsek");
const btnPrimeniSve = document.getElementById("btnPrimeniSve");
const btnReset = document.getElementById("btnReset");

// 2) Storage
const STORAGE_KEY = "studenti";
let studenti = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
//ucitava listu studentaa koja ostaje u localstorage i pretvara u json

// 3) Cuvanje
function sacuvaj() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(studenti));
}

// 4) Render tabele
function renderTabela(lista) {
  tabelaTelo.innerHTML = "";//brise da se ne bi duplirali podaci

  lista.forEach((s) => {
    const tr = document.createElement("tr"); //za svakog studenta pravi jedan red

    //sta sse nal,lazi unutar ovog el odn sadrzaj unutar reda
    //td su kao kolone 6 razlicitih kol
    tr.innerHTML = `
      <td>${s.ime}</td>
      <td>${s.prezime}</td>
      <td>${s.indeks}</td>
      <td>${s.godina}</td>
      <td>${Number(s.prosek).toFixed(2)}</td>
      <td class="actions">
        <button type="button" class="btn btn-success" data-indeks="${s.indeks}">Izmeni</button>
        <button type="button" class="btn btn-danger" data-indeks="${s.indeks}">Obriši</button>
      </td>
    `;
    //dugme izmeni i obrisi moraju da zbaju kod studenta trebaju da menjaju/brisu zato na digme stavim data-indeks"${s.indeks}"


    tabelaTelo.appendChild(tr); //znaci ovaj red ubaci u tabelu
  });
}

// 5) Reset forme unosa
//kada dodam studenta forma se isprazni da mogu sledeceg da ubacim
function ocistiUnos() {
  imeEl.value = "";
  prezimeEl.value = "";
  indeksEl.value = "";
  prosekEl.value = "";
  godinaUnosEl.value = "1";
}

// 6) Validacija
function validacijaStudenta(s) {
  if (!s.ime || !s.prezime || !s.indeks || s.prosek === "" || !s.godina) {
    return "Popuni sva polja.";
  }

  const indeksRegex = /^\d{4}\/\d{4}$/;
  if (!indeksRegex.test(s.indeks)) {
    return "Indeks mora biti u formatu 2023/0001.";
  }

  const p = Number(s.prosek);
  if (Number.isNaN(p) || p < 6 || p > 10) {
    return "Prosek mora biti između 6 i 10.";
  }

  if (studenti.some(x => x.indeks === s.indeks)) {
    return "Student sa tim indeksom već postoji.";
  }

  return null;
}

// 7) Dodaj
//eventlistener koji odreaguje na klik
btnDodaj.addEventListener("click", () => {
  const novi = {
    ime: imeEl.value.trim(),
    prezime: prezimeEl.value.trim(),
    indeks: indeksEl.value.trim(),
    godina: Number(godinaUnosEl.value),
    prosek: Number(prosekEl.value) // VAŽNO: čuvamo kao broj
    //napravio novi objekat
  };

  const greska = validacijaStudenta(novi);
  if (greska) {
    alert(greska);
    return;
  }

  studenti.push(novi);
  sacuvaj();
  renderTabela(studenti);
  ocistiUnos();
});

// 8) Obrisi / Izmeni
// e je event ovj 
tabelaTelo.addEventListener("click", (e) => {
  const target = e.target;

  //iz htmla dugme obrisi izgleda ovako <button class="btn btn-danger" data-indeks="2023/0001">Obriši</button>
  //ako ima btn danger obrisi 
  if (target.classList.contains("btn-danger")) {
    const indeks = target.getAttribute("data-indeks"); //getattribute dobija tacnu vr za indeks i sad zna tacno kog studenta treba da brise 
    studenti = studenti.filter(s => s.indeks !== indeks);//pravi se nova lista sa svim studentima koji nisu ovaj sto zelimo da ga obrisemo
    //svi sem njega i zatim se takva tabela cuva 
    sacuvaj();
    renderTabela(studenti);//opet cu nacrtati tu tabelu 
  }

  //u htmlu za izmeni izgleda ovako  <button class="btn btn-success" data-indeks="2023/0001">Izmeni</button>
  if (target.classList.contains("btn-success")) {
  const indeks = target.getAttribute("data-indeks");
  const s = studenti.find(x => x.indeks === indeks);
  if (!s) return;

  const novoIme = prompt("Novo ime:", s.ime);
  if (novoIme === null) return;

  const novoPrezime = prompt("Novo prezime:", s.prezime);
  if (novoPrezime === null) return;

  const noviProsek = prompt("Novi prosek (6-10):", String(s.prosek));
  if (noviProsek === null) return;

  const novaGodina = prompt("Nova godina studija (1-4):", String(s.godina));
  if (novaGodina === null) return;

  const p = Number(noviProsek);
  if (Number.isNaN(p) || p < 6 || p > 10) {
    alert("Neispravan prosek.");
    return;
  }

  const g = Number(novaGodina);
  if (!Number.isInteger(g) || g < 1 || g > 4) {
    alert("Godina mora biti ceo broj 1-4.");
    return;
  }

  s.ime = novoIme.trim();
  s.prezime = novoPrezime.trim();
  s.prosek = p;
  s.godina = g;

  sacuvaj();
  renderTabela(studenti);
}
});

// --- FILTER FUNKCIJE ---

function filtrirajSamoGodinu() {
  const godinaFilter = filterGodinaEl.value; // "sve" ili "1"-"4"
  if (godinaFilter === "sve") return renderTabela(studenti);

  const filtrirano = studenti.filter(s => String(s.godina) === godinaFilter);
  renderTabela(filtrirano);
}

function filtrirajSamoProsek() {
  const minp = filterMinProsekEl.value.trim();
  if (minp === "") return renderTabela(studenti);

  const minProsek = Number(minp);
  if (Number.isNaN(minProsek)) return renderTabela(studenti);

  const filtrirano = studenti.filter(s => Number(s.prosek) > minProsek);
  renderTabela(filtrirano);
}

function filtrirajOba() {
  const godinaFilter = filterGodinaEl.value;
  const minp = filterMinProsekEl.value.trim();

  let filtrirano = [...studenti];

  if (godinaFilter !== "sve") {
    filtrirano = filtrirano.filter(s => String(s.godina) === godinaFilter);
  }

  if (minp !== "") {
    const minProsek = Number(minp);
    if (!Number.isNaN(minProsek)) {
      filtrirano = filtrirano.filter(s => Number(s.prosek) > minProsek);
    }
  }

  renderTabela(filtrirano);
}

function resetFiltera() {
  filterGodinaEl.value = "sve"; 
  filterMinProsekEl.value = "";
  renderTabela(studenti);
}

// Dugmad
btnFilterGodina.addEventListener("click", filtrirajSamoGodinu);
btnFilterProsek.addEventListener("click", filtrirajSamoProsek);
btnPrimeniSve.addEventListener("click", filtrirajOba);
btnReset.addEventListener("click", resetFiltera);

// 10) Init
renderTabela(studenti);
