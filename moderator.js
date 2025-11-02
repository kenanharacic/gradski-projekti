import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// 🔹 Supabase konfiguracija (ista kao i kod admina)
const SUPABASE_URL = "https://gqmtbeluwgmjazlhdstn.supabase.co"
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxbXRiZWx1d2dtamF6bGhkc3RuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA3Mzc5NjQsImV4cCI6MjA3NjMxMzk2NH0.lilTqIkOcfjrAHxEvvJkTeglcRob3tcY3gOkyr8Aiec"
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// 🔹 HTML elementi
const projectContainer = document.getElementById("projectContainer")
const logoutBtn = document.getElementById("logoutBtn")

// 🟦 Učitavanje projekata
async function loadProjects() {
  const { data, error } = await supabase.from("projekti").select("*").order("id", { ascending: false })

  if (error) {
    console.error("❌ Greška pri učitavanju projekata:", error.message)
    return
  }

  projectContainer.innerHTML = ""

  if (!data || data.length === 0) {
    projectContainer.innerHTML = "<p>Nema dostupnih projekata.</p>"
    return
  }

  // 🔹 Kreiraj kartice projekata
  data.forEach(p => {
    const card = document.createElement("div")
    card.classList.add("project-card")

    card.innerHTML = `
      <h3>${p.naziv}</h3>
      <textarea id="opis-${p.id}" rows="3">${p.opis}</textarea>
      <p><strong>Odgovorna osoba:</strong> ${p.odgovorna_osoba}</p>
      <p><strong>Datum početka:</strong> ${p.datum_pocetka}</p>
      <p><strong>Datum završetka:</strong> ${p.datum_zavrsetka}</p>
      <label>Status:</label>
      <select id="status-${p.id}">
        <option value="Planiranje" ${p.status === "Planiranje" ? "selected" : ""}>Planiranje</option>
        <option value="U tijeku" ${p.status === "U tijeku" ? "selected" : ""}>U tijeku</option>
        <option value="Završeno" ${p.status === "Završeno" ? "selected" : ""}>Završeno</option>
      </select>
      ${p.dokument_url ? `<p><a href="${p.dokument_url}" target="_blank">📄 Pogledaj dokument</a></p>` : ""}
      <button onclick="saveChanges('${p.id}')">💾 Spremi promjene</button>
    `

    projectContainer.appendChild(card)
  })
}

// 🟩 Funkcija za ažuriranje projekta
window.saveChanges = async function (id) {
  const noviOpis = document.getElementById(`opis-${id}`).value
  const noviStatus = document.getElementById(`status-${id}`).value

  const { error } = await supabase
    .from("projekti")
    .update({
      opis: noviOpis,
      status: noviStatus
    })
    .eq("id", id)

  if (error) {
    alert("❌ Greška pri ažuriranju: " + error.message)
  } else {
    alert("✅ Promjene uspješno spremljene!")
    loadProjects()
  }
}

// 🟥 Odjava korisnika
logoutBtn.addEventListener("click", async () => {
  await supabase.auth.signOut()
  localStorage.removeItem("session")
  localStorage.removeItem("role")
  window.location.href = "login.html"
})

// 🟦 Učitaj projekte odmah
loadProjects()
