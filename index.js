import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// Supabase konfiguracija
const SUPABASE_URL = "https://gqmtbeluwgmjazlhdstn.supabase.co"
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxbXRiZWx1d2dtamF6bGhkc3RuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA3Mzc5NjQsImV4cCI6MjA3NjMxMzk2NH0.lilTqIkOcfjrAHxEvvJkTeglcRob3tcY3gOkyr8Aiec"
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

//  HTML elementi
const projectContainer = document.getElementById("projectContainer")

//  Učitavanje projekata
async function loadProjects() {
  const { data, error } = await supabase
    .from("projekti")
    .select("*")
    .order("id", { ascending: false })

  if (error) {
    console.error("❌ Greška pri učitavanju projekata:", error.message)
    projectContainer.innerHTML = "<p>Greška pri dohvaćanju podataka.</p>"
    return
  }

  if (!data || data.length === 0) {
    projectContainer.innerHTML = "<p>Trenutno nema aktivnih projekata.</p>"
    return
  }

  projectContainer.innerHTML = ""

  data.forEach(p => {
    const card = document.createElement("div")
    card.classList.add("project-card")

    card.innerHTML = `
      <h3>${p.naziv}</h3>
      <p>${p.opis}</p>
      <p><strong>Odgovorna osoba:</strong> ${p.odgovorna_osoba}</p>
      <p><strong>Datum početka:</strong> ${p.datum_pocetka}</p>
      <p><strong>Datum završetka:</strong> ${p.datum_zavrsetka}</p>
      <p><strong>Status:</strong> ${p.status}</p>
      ${p.dokument_url ? `<p><a href="${p.dokument_url}" target="_blank">📄 Pogledaj dokument</a></p>` : ""}
    `

    projectContainer.appendChild(card)
  })
}

//  Automatski učitaj projekte pri otvaranju stranice
loadProjects()
