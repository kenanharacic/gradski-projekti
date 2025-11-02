import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'


const SUPABASE_URL = "https://gqmtbeluwgmjazlhdstn.supabase.co"
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxbXRiZWx1d2dtamF6bGhkc3RuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA3Mzc5NjQsImV4cCI6MjA3NjMxMzk2NH0.lilTqIkOcfjrAHxEvvJkTeglcRob3tcY3gOkyr8Aiec"
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)


const projectContainer = document.getElementById("projectContainer")
const searchInput = document.getElementById("searchInput")


async function loadProjects(filter = "") {
    let { data, error } = await supabase
        .from('projekti')
        .select('*')
        .ilike('naziv', `%${filter}%`)
        .order('id', { ascending: false })

    if (error) {
        console.error("Greška pri učitavanju:", error)
        return
    }

    projectContainer.innerHTML = ""

    data.forEach(project => {
        const card = document.createElement("div")
        card.classList.add("project-card")
        card.innerHTML = `
            <h3>${project.naziv}</h3>
            <p>${project.opis}</p>
            <p><strong>Odgovorna osoba:</strong> ${project.odgovorna_osoba}</p>
            <p><strong>Početak:</strong> ${project.datum_pocetka} — <strong>Završetak:</strong> ${project.datum_zavrsetka}</p>
            <p><strong>Status:</strong> ${project.status}</p>
        `
        projectContainer.appendChild(card)
    })
}


searchInput.addEventListener("input", (e) => {
    loadProjects(e.target.value)
})


loadProjects()

const filterStatus = document.getElementById("filterStatus");
const filterPerson = document.getElementById("filterPerson");
const filterYear = document.getElementById("filterYear");
const filterBtn = document.getElementById("filterBtn");
const clearFilterBtn = document.getElementById("clearFilterBtn");

filterBtn.addEventListener("click", async () => {
  let query = supabase.from("projekti").select("*");

  if (filterStatus.value) query = query.eq("status", filterStatus.value);
  if (filterPerson.value) query = query.ilike("odgovorna_osoba", `%${filterPerson.value}%`);
  if (filterYear.value)
    query = query.gte("datum_pocetka", `${filterYear.value}-01-01`).lte("datum_pocetka", `${filterYear.value}-12-31`);

  const { data, error } = await query.order("datum_pocetka", { ascending: false });
  if (error) return alert("❌ Greška prilikom filtriranja!");

  renderProjects(data);
});

clearFilterBtn.addEventListener("click", () => {
  filterStatus.value = "";
  filterPerson.value = "";
  filterYear.value = "";
  loadProjects();
});


function renderProjects(data) {
  projectContainer.innerHTML = "";
  data.forEach(p => {
    const card = document.createElement("div");
    card.classList.add("project-card");
    card.innerHTML = `
      <h3>${p.naziv}</h3>
      <p>${p.opis}</p>
      <p><strong>Odgovorna:</strong> ${p.odgovorna_osoba}</p>
      <p>${p.datum_pocetka} – ${p.datum_zavrsetka}</p>
      <p><strong>Status:</strong> ${p.status}</p>
      ${p.dokument_url ? `<a href="${p.dokument_url}" target="_blank">📎 Dokument</a>` : ""}
    `;
    projectContainer.appendChild(card);
  });
}

const statusFilter = document.getElementById("statusFilter")

statusFilter.addEventListener("change", async (e) => {
  const filter = e.target.value
  let query = supabase.from('projekti').select('*')
  if (filter) query = query.eq('status', filter)
  const { data, error } = await query
  renderProjects(data)
})

function renderProjects(data) {
  projectContainer.innerHTML = ""
  data.forEach(project => {
    const card = document.createElement("div")
    card.classList.add("project-card")
    card.innerHTML = `
      <h3>${project.naziv}</h3>
      <p>${project.opis}</p>
      <p><strong>Odgovorna:</strong> ${project.odgovorna_osoba}</p>
      <p>${project.datum_pocetka} - ${project.datum_zavrsetka}</p>
      <p><strong>Status:</strong> ${project.status}</p>
    `
    if (project.dokument_url) {
      card.innerHTML += `<a href="${project.dokument_url}" target="_blank">📄 Dokument</a>`
    }
    projectContainer.appendChild(card)
  })
}
