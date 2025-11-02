
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// 🔹 Supabase konfiguracija
const SUPABASE_URL = "https://gqmtbeluwgmjazlhdstn.supabase.co"
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxbXRiZWx1d2dtamF6bGhkc3RuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA3Mzc5NjQsImV4cCI6MjA3NjMxMzk2NH0.lilTqIkOcfjrAHxEvvJkTeglcRob3tcY3gOkyr8Aiec"
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// 🔹 HTML elementi
const emailInput = document.getElementById("email")
const passInput = document.getElementById("password")
const loginBtn = document.getElementById("loginBtn")
const message = document.getElementById("message")

// 🔹 Prijava korisnika
loginBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim()
  const password = passInput.value.trim()

  if (!email || !password) {
    message.textContent = "⚠️ Unesite email i lozinku!"
    return
  }

  console.log("➡️ Pokušavam prijavu za:", email)

  // 🔹 Supabase login
  const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (loginError) {
    console.error("❌ Greška kod prijave:", loginError.message)
    message.textContent = "❌ Pogrešan email ili lozinka."
    return
  }

  console.log("✅ Prijava uspješna, pokušavam dohvatiti ulogu iz tablice...")

  // 🔹 Dohvaćanje uloge iz tablice "korisnici"
  const { data: korisnik, error: roleError } = await supabase
    .from("korisnici")
    .select("uloga")
    .eq("email", email)
    .maybeSingle()

  console.log("📄 Rezultat iz baze:", korisnik, "Greška:", roleError)

  if (roleError) {
    console.error("⚠️ Greška pri dohvaćanju uloge:", roleError.message)
    message.textContent = "⚠️ Greška pri dohvaćanju uloge."
    return
  }

  const role = korisnik?.uloga
  console.log("🎭 Detektirana uloga:", role)

  if (!role) {
    message.textContent = "⚠️ Korisnik nema dodijeljenu ulogu u bazi."
    return
  }

  // 🔹 Spremanje sesije
  localStorage.setItem("role", role)
  localStorage.setItem("session", JSON.stringify(loginData.session))

  // 🔹 Redirekcije po ulozi
  if (role === "admin") {
    console.log("➡️ ADMIN DETEKTIRAN — preusmjeravam na admin.html")
    window.location.href = "admin.html"
  } else if (role === "moderator") {
    console.log("➡️ MODERATOR DETEKTIRAN — preusmjeravam na moderator.html")
    window.location.href = "moderator.html"
  } else {
    message.textContent = "⚠️ Ova uloga nema pristup sustavu."
  }
})
