import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'


const SUPABASE_URL = "https://gqmtbeluwgmjazlhdstn.supabase.co"
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxbXRiZWx1d2dtamF6bGhkc3RuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA3Mzc5NjQsImV4cCI6MjA3NjMxMzk2NH0.lilTqIkOcfjrAHxEvvJkTeglcRob3tcY3gOkyr8Aiec"
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

const naziv = document.getElementById("naziv")
const opis = document.getElementById("opis")
const odgovorna = document.getElementById("odgovorna")
const pocetak = document.getElementById("pocetak")
const zavrsetak = document.getElementById("zavrsetak")
const status = document.getElementById("status")
const dokumentInput = document.getElementById("dokument")
const addBtn = document.getElementById("addBtn")
const projectContainer = document.getElementById("projectContainer")
const logoutBtn = document.getElementById("logoutBtn")


addBtn.addEventListener("click", async () => {
  let dokumentUrl = null

  
  if (dokumentInput.files.length > 0) {
    const file = dokumentInput.files[0]
    const fileName = `${Date.now()}_${file.name}`
    const { data, error } = await supabase.storage
      .from('projekti-dokumenti')
      .upload(fileName, file)

    if (error) {
      alert("❌ Greška pri uploadu dokumenta: " + error.message)
      return
    }

    const { data: publicUrlData } = supabase.storage
      .from('projekti-dokumenti')
      .getPublicUrl(fileName)

    dokumentUrl = publicUrlData.publicUrl
  }


  const { error: insertError } = await supabase.from("projekti").insert([{
    naziv: naziv.value,
    opis: opis.value,
    odgovorna_osoba: odgovorna.value,
    datum_pocetka: pocetak.value,
    datum_zavrsetka: zavrsetak.value,
    status: status.value,
    dokument_url: dokumentUrl
  }])

  if (insertError) {
    alert("❌ Greška: " + insertError.message)
  } else {
    alert("✅ Projekt uspješno dodan!")
    await loadProjects()
  }
})


async function loadProjects() {
  const { data, error } = await supabase.from("projekti").select("*").order("id", { ascending: false })
  if (error) {
    console.error(error)
    return
  }

  projectContainer.innerHTML = ""
  data.forEach(p => {
    const card = document.createElement("div")
    card.classList.add("project-card")
    card.setAttribute("data-id", p.id) 

    card.innerHTML = `
      <h3>${p.naziv}</h3>
      <p>${p.opis}</p>
      <p><strong>Odgovorna osoba:</strong> ${p.odgovorna_osoba}</p>
      <p><strong>Datum početka:</strong> ${p.datum_pocetka}</p>
      <p><strong>Datum završetka:</strong> ${p.datum_zavrsetka}</p>
      <p><strong>Status:</strong> ${p.status}</p>
      ${p.dokument_url ? `<p><a href="${p.dokument_url}" target="_blank">📄 Pogledaj dokument</a></p>` : ""}
      <button class="deleteBtn" onclick="deleteProject('${p.id}')">🗑️ Obriši</button>
    `
    projectContainer.appendChild(card)
  })
}


async function deleteProject(id) {
  const potvrda = confirm("Jeste li sigurni da želite obrisati ovaj projekt?");
  if (!potvrda) return;

  const { error } = await supabase
    .from("projekti")
    .delete()
    .eq("id", id);

  if (error) {
    alert("❌ Greška pri brisanju projekta: " + error.message);
  } else {
    alert("✅ Projekt uspješno obrisan!");
    await loadProjects();

    
    const card = document.querySelector(`[data-id='${id}']`);
    if (card) card.remove();
  }
}


window.deleteProject = deleteProject;


logoutBtn.addEventListener("click", async () => {
  await supabase.auth.signOut()
  localStorage.removeItem("session")
  window.location.href = "login.html"
})


loadProjects()
