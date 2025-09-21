/* Navigation toggle */
function toggleMenu() {
  document.querySelector(".nav-links").classList.toggle("active");
}

/* Simple email validation */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* -------- Authentication (simulated via localStorage) -------- */
function validateSignup(event) {
  event.preventDefault();
  const email = document.getElementById("signupEmail").value.trim();
  const pass = document.getElementById("signupPassword").value;
  const confirm = document.getElementById("signupConfirm").value;
  const name = document.getElementById("signupName").value.trim();
  const phone = document.getElementById("signupPhone").value.trim();

  if (!isValidEmail(email)) return alert("Email tidak valid.");
  if (pass.length < 8) return alert("Password minimal 8 karakter.");
  if (pass !== confirm) return alert("Password dan konfirmasi harus sama.");
  if (!/^[a-zA-Z ]{3,32}$/.test(name)) return alert("Nama hanya huruf, 3-32 karakter.");
  if (!/^08[0-9]{8,14}$/.test(phone)) return alert("Nomor HP harus mulai 08 dan panjang 10-16 digit.");

  const users = JSON.parse(localStorage.getItem("amanin_users") || "[]");
  if (users.find(u => u.email === email)) return alert("Email sudah terdaftar.");
  users.push({ email, pass, name, phone });
  localStorage.setItem("amanin_users", JSON.stringify(users));
  alert("Sign Up berhasil! Silakan login.");
  window.location.href = "login.html";
}

function validateLogin(event) {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!isValidEmail(email)) {
    alert("Email tidak valid.");
    return false;
  }
  const users = JSON.parse(localStorage.getItem("amanin_users") || "[]");
  const user = users.find(u => u.email === email && u.pass === password);
  if (!user) {
    alert("Email atau password salah.");
    return false;
  }
  localStorage.setItem("amanin_session", JSON.stringify({ email: user.email, name: user.name }));
  alert("Login berhasil!");
  window.location.href = "index.html";
  return true;
}

function checkAuthRedirect() {
  const session = JSON.parse(localStorage.getItem("amanin_session") || "null");
  if (!session) {
    alert("Anda harus login untuk mengakses halaman ini.");
    window.location.href = "login.html";
    return false;
  }
  return true;
}

function logout() {
  localStorage.removeItem("amanin_session");
  window.location.href = "index.html";
}

function openProductDetail(type, id) {
  // Store the product type for later use
  const currentUrl = window.location.pathname;
  let productType = 'default';
  
  if (currentUrl.includes('kesehatan1')) productType = 'kesehatan-premium';
  else if (currentUrl.includes('kesehatan2')) productType = 'kesehatan-keluarga';
  else if (currentUrl.includes('kesehatan3')) productType = 'kesehatan-biasa';
  else if (currentUrl.includes('mobil1')) productType = 'mobil-comprehensive';
  else if (currentUrl.includes('mobil2')) productType = 'mobil-tlo';
  else if (currentUrl.includes('mobil3')) productType = 'mobil-premium';
  else if (currentUrl.includes('jiwa1')) productType = 'jiwa-proteksi';
  else if (currentUrl.includes('jiwa2')) productType = 'jiwa-investasi';
  else if (currentUrl.includes('jiwa3')) productType = 'jiwa-biasa';
  
  localStorage.setItem('current_product_type', productType);
  window.location.href = `${type}${id}.html`;
}

/* -------- Age calculation helper -------- */
function calcAge(dobString) {
  const dob = new Date(dobString);
  const diff = Date.now() - dob.getTime();
  const age = new Date(diff).getUTCFullYear() - 1970;
  return age;
}

/* -------- ENHANCED Premium calculations with product differentiation -------- */

// ENHANCED: Detect product type from referrer or localStorage
function detectProductType() {
  // Check if there's a stored product type (set when user clicks from detail page)
  const storedType = localStorage.getItem('current_product_type');
  if (storedType) {
    return storedType;
  }
  
  // Fallback: detect from current URL
  const url = window.location.pathname;
  
  // Health products
  if (url.includes('kesehatan1') || url.includes('beli-kesehatan')) return 'kesehatan-premium';
  if (url.includes('kesehatan2')) return 'kesehatan-keluarga';
  if (url.includes('kesehatan3')) return 'kesehatan-biasa';
  
  // Car products  
  if (url.includes('mobil1') || url.includes('beli-mobil')) return 'mobil-comprehensive';
  if (url.includes('mobil2')) return 'mobil-tlo';
  if (url.includes('mobil3')) return 'mobil-premium';
  
  // Life products
  if (url.includes('jiwa1') || url.includes('beli-jiwa')) return 'jiwa-proteksi';
  if (url.includes('jiwa2')) return 'jiwa-investasi';
  if (url.includes('jiwa3')) return 'jiwa-biasa';
  
  return 'default';
}

// Enhanced Car Premium Calculation - MODERATE PRICING DIFFERENCE
function calcCarPremium(year, price) {
  const currentYear = new Date().getFullYear();
  const age = currentYear - parseInt(year, 10);
  const x = Number(price);
  const productType = detectProductType();
  
  // Standard rate calculation as per PDF
  let baseRate = 0.025; // Default comprehensive rate
  if (age <= 3) baseRate = 0.025;
  else if (age > 3 && age <= 5) baseRate = x < 200000000 ? 0.04 : 0.03;
  else baseRate = 0.05;
  
  // Product-specific rate adjustments (MODERATE DIFFERENCES)
  let multiplier = 1;
  switch(productType) {
    case 'mobil-comprehensive':
      multiplier = 1.0; // Standard rate (no change)
      break;
    case 'mobil-tlo':
      multiplier = 0.85; // 15% cheaper for TLO
      break;
    case 'mobil-premium':
      multiplier = 1.15; // 15% more expensive for premium
      break;
  }
  
  return Math.round(baseRate * x * multiplier);
}

// Enhanced Health Premium Calculation - MODERATE PRICING DIFFERENCE
function calcHealthPremium(dobString, smoke, hipertensi, diabetes) {
  const u = calcAge(dobString);
  const productType = detectProductType();
  
  let P = 2000000; // Base premium as per PDF
  
  // Calculate age multiplier as per PDF
  let m = 0.2;
  if (u <= 20) m = 0.1;
  else if (u > 20 && u <= 35) m = 0.2;
  else if (u > 35 && u <= 50) m = 0.25;
  else if (u > 50) m = 0.4;
  
  const k1 = smoke ? 1 : 0;
  const k2 = hipertensi ? 1 : 0;
  const k3 = diabetes ? 1 : 0;
  
  // FIXED FORMULA from PDF: P + (m * P) + (k1 * 0.5P) + (k2 * 0.4P) + (k3 * 0.5P)
  const basePrice = P + (m * P) + (k1 * 0.5 * P) + (k2 * 0.4 * P) + (k3 * 0.5 * P);
  
  // Product-specific adjustments (MODERATE DIFFERENCES)
  let multiplier = 1;
  switch(productType) {
    case 'kesehatan-premium':
      multiplier = 1.1; // 10% more for premium features
      break;
    case 'kesehatan-keluarga':
      multiplier = 1.15; // 15% more for family coverage
      break;
    case 'kesehatan-biasa':
      multiplier = 0.9; // 10% discount for basic package
      break;
  }
  
  return Math.round(basePrice * multiplier);
}

// Enhanced Life Premium Calculation - MODERATE PRICING DIFFERENCE
function calcLifePremium(dobString, t) {
  const u = calcAge(dobString);
  const productType = detectProductType();
  
  // Standard rate calculation as per PDF
  let m = 0.002;
  if (u <= 30) m = 0.002;
  else if (u > 30 && u <= 50) m = 0.004;
  else if (u > 50) m = 0.01;
  
  // Product-specific rate adjustments (MODERATE DIFFERENCES)
  let multiplier = 1;
  switch(productType) {
    case 'jiwa-proteksi':
      multiplier = 1.0; // Standard rates (no change)
      break;
    case 'jiwa-investasi':
      multiplier = 1.12; // 12% higher for investment component
      break;
    case 'jiwa-biasa':
      multiplier = 0.92; // 8% lower for basic package
      break;
  }
  
  return Math.round(m * Number(t) * multiplier);
}

/* Purchase Handlers */
function handleCarPurchase(event) {
  event.preventDefault();
  if (!checkAuthRedirect()) return;
  const form = event.target;
  const merk = form.merk.value.trim();
  const jenis = form.jenis.value.trim();
  const tahun = form.tahun.value.trim();
  const harga = form.harga.value.trim().replace(/[.,\sRp]/g, "");
  const plat = form.plat.value.trim();
  const mesin = form.mesin.value.trim();
  const rangka = form.rangka.value.trim();
  const pemilik = form.pemilik.value.trim();
  
  if (!merk || !jenis || !tahun || !harga || !plat || !mesin || !rangka || !pemilik) {
    return alert("Semua field harus diisi.");
  }
  
  const premium = calcCarPremium(tahun, harga);
  const productType = detectProductType();
  
  // Get product name based on type
  let productName = "Asuransi Mobil";
  switch(productType) {
    case 'mobil-comprehensive': productName = "Asuransi Mobil Comprehensive"; break;
    case 'mobil-tlo': productName = "Asuransi Mobil TLO"; break;
    case 'mobil-premium': productName = "Asuransi Mobil Premium"; break;
  }
  
  const purchase = {
    id: "car-" + Date.now(),
    type: productName,
    name: `${merk} ${jenis} (${tahun}) - ${productName}`,
    date: new Date().toISOString(),
    price: Math.round(premium),
    status: "Belum Lunas",
    details: { merk, jenis, tahun, harga, plat, mesin, rangka, pemilik, productType }
  };
  savePurchaseAndCheckout(purchase);
}

function handleHealthPurchase(event) {
  event.preventDefault();
  if (!checkAuthRedirect()) return;
  const form = event.target;
  const nama = form.nama.value.trim();
  const dob = form.tgl_lahir.value;
  const pekerjaan = form.pekerjaan.value.trim();
  const smoke = form.merokok.value === "ya";
  const hipertensi = form.hipertensi.value === "ya";
  const diabetes = form.diabetes.value === "ya";
  
  if (!nama || !dob || !pekerjaan) return alert("Semua field harus diisi.");
  
  const premium = calcHealthPremium(dob, smoke, hipertensi, diabetes);
  const productType = detectProductType();
  
  let productName = "Asuransi Kesehatan";
  switch(productType) {
    case 'kesehatan-premium': productName = "Asuransi Kesehatan Premium"; break;
    case 'kesehatan-keluarga': productName = "Asuransi Kesehatan Keluarga"; break;
    case 'kesehatan-biasa': productName = "Asuransi Kesehatan Biasa"; break;
  }
  
  const purchase = {
    id: "health-" + Date.now(),
    type: productName,
    name: `${productName} - ${nama}`,
    date: new Date().toISOString(),
    price: Math.round(premium),
    status: "Belum Lunas",
    details: { nama, dob, pekerjaan, smoke, hipertensi, diabetes, productType }
  };
  savePurchaseAndCheckout(purchase);
}

function handleLifePurchase(event) {
  event.preventDefault();
  if (!checkAuthRedirect()) return;
  const form = event.target;
  const nama = form.nama.value.trim();
  const dob = form.tgl_lahir.value;
  const pertanggungan = form.pertanggungan.value;
  
  if (!nama || !dob || !pertanggungan) return alert("Semua field harus diisi.");
  
  const premium = calcLifePremium(dob, pertanggungan);
  const productType = detectProductType();
  
  let productName = "Asuransi Jiwa";
  switch(productType) {
    case 'jiwa-proteksi': productName = "Asuransi Jiwa Proteksi"; break;
    case 'jiwa-investasi': productName = "Asuransi Jiwa Investasi"; break;  
    case 'jiwa-biasa': productName = "Asuransi Jiwa Biasa"; break;
  }
  
  const purchase = {
    id: "life-" + Date.now(),
    type: productName,
    name: `${productName} - ${nama}`,
    date: new Date().toISOString(),
    price: Math.round(premium),
    status: "Belum Lunas",
    details: { nama, dob, pertanggungan, productType }
  };
  savePurchaseAndCheckout(purchase);
}

function savePurchaseAndCheckout(purchase) {
  localStorage.setItem("amanin_pending_purchase", JSON.stringify(purchase));
  window.location.href = "checkout.html";
}

/* Checkout */
function loadCheckout() {
  if (!checkAuthRedirect()) return;
  const p = JSON.parse(localStorage.getItem("amanin_pending_purchase") || "null");
  if (!p) {
    document.getElementById("checkout-area").innerHTML = "<p>Tidak ada pembelian aktif.</p>";
    return;
  }
  document.getElementById("checkout-item").textContent = p.name;
  document.getElementById("checkout-type").textContent = p.type;
  document.getElementById("checkout-price").textContent = "Rp " + Number(p.price).toLocaleString("id-ID");
}

function handlePayment(event) {
  event.preventDefault();
  if (!checkAuthRedirect()) return;
  const method = document.querySelector('input[name="method"]:checked')?.value;
  if (!method) return alert("Pilih metode pembayaran.");
  const p = JSON.parse(localStorage.getItem("amanin_pending_purchase") || "null");
  if (!p) return alert("Tidak ada pembelian aktif.");
  p.status = "Lunas";
  p.paymentMethod = method;
  p.paidAt = new Date().toISOString();
  const history = JSON.parse(localStorage.getItem("amanin_history") || "[]");
  history.push(p);
  localStorage.setItem("amanin_history", JSON.stringify(history));
  localStorage.removeItem("amanin_pending_purchase");
  alert("Pembayaran berhasil! Mengarah ke histori pembelian.");
  window.location.href = "history.html";
}

/* History */
function loadHistory() {
  if (!checkAuthRedirect()) return;
  const history = JSON.parse(localStorage.getItem("amanin_history") || "[]");
  const el = document.getElementById("history-list");
  if (!el) return;
  if (history.length === 0) {
    el.innerHTML = "<p>Belum ada histori pembelian.</p>";
    return;
  }
  el.innerHTML = "";
  history.reverse().forEach(h => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `<h4>${h.name}</h4>
      <p>Jenis: ${h.type}</p>
      <p>Tanggal: ${new Date(h.date).toLocaleString()}</p>
      <p>Harga: Rp ${Number(h.price).toLocaleString("id-ID")}</p>
      <p>Status: ${h.status}</p>
      ${h.paymentMethod ? "<p>Metode: " + h.paymentMethod + "</p>" : ""}
    `;
    el.appendChild(item);
  });
}

function showSessionInHeader() {
  const session = JSON.parse(localStorage.getItem("amanin_session") || "null");
  const nav = document.querySelector(".nav-links");
  if (!nav) return;
  if (session) {
    nav.innerHTML = `<a href="index.html">Home</a>
    <a href="history.html">Histori</a>
    <a href="#" onclick="logout();return false;">Logout (${session.name.split(' ')[0]})</a>`;
  }
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
    }
  });
}, { threshold: 0.2 });

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('.hidden').forEach(el => observer.observe(el));
  showSessionInHeader();
  if (document.getElementById("checkout-area")) loadCheckout();
  if (document.getElementById("history-list")) loadHistory();
});