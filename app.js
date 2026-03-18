// ==========================================
//   CINEVERSE — Movie Ticket Booking App JS
// ==========================================

/* ---- DATA ---- */
const MOVIES = [
  { id: 1, title: "Interstellar Redux", emoji: "🌌", genre: "sci-fi", rating: "U/A", imdb: "9.1", duration: "2h 49m", lang: "IMAX", price: 320, about: "A team of explorers travel through a wormhole in space." },
  { id: 2, title: "Shadow Protocol", emoji: "🕵️", genre: "thriller", rating: "A", imdb: "8.4", duration: "2h 12m", lang: "4DX", price: 280, about: "An intelligence officer goes rogue to expose a global conspiracy." },
  { id: 3, title: "The Last Kingdom", emoji: "⚔️", genre: "action", rating: "U/A", imdb: "8.7", duration: "2h 35m", lang: "DOLBY", price: 300, about: "An epic tale of warriors battling for the soul of a nation." },
  { id: 4, title: "Echoes of You", emoji: "💔", genre: "drama", rating: "U", imdb: "8.0", duration: "1h 58m", lang: "HD", price: 220, about: "A soul-stirring journey through love, loss, and rediscovery." },
  { id: 5, title: "Neon City", emoji: "🌆", genre: "sci-fi", rating: "A", imdb: "7.9", duration: "2h 5m", lang: "IMAX", price: 350, about: "In a dystopian megacity, one rebel fights back against the regime." },
  { id: 6, title: "Laughing Loud", emoji: "😂", genre: "comedy", rating: "U", imdb: "7.5", duration: "1h 45m", lang: "HD", price: 200, about: "A stand-up comedian accidentally becomes a viral internet sensation." },
  { id: 7, title: "Dune: Ascension", emoji: "🏜️", genre: "sci-fi", rating: "U/A", imdb: "9.0", duration: "2h 58m", lang: "IMAX", price: 380, about: "The heir to a great house faces his ultimate destiny on Arrakis." },
  { id: 8, title: "Crimson Tides", emoji: "🌊", genre: "thriller", rating: "A", imdb: "8.2", duration: "2h 20m", lang: "DOLBY", price: 260, about: "A naval commander makes a decision that could trigger nuclear war." },
  { id: 9, title: "Little Wonders", emoji: "✨", genre: "animation", rating: "U", imdb: "8.6", duration: "1h 52m", lang: "3D", price: 240, about: "A tiny creature embarks on a big adventure to find home." },
  { id: 10, title: "Flames of Justice", emoji: "🔥", genre: "action", rating: "U/A", imdb: "8.3", duration: "2h 18m", lang: "4DX", price: 310, about: "A retired detective returns to deliver justice one last time." },
  { id: 11, title: "Perfect Strangers", emoji: "🎭", genre: "drama", rating: "U/A", imdb: "7.8", duration: "1h 55m", lang: "HD", price: 210, about: "Six friends reveal their darkest secrets in one chaotic dinner." },
  { id: 12, title: "Robo Wars", emoji: "🤖", genre: "action", rating: "U/A", imdb: "7.6", duration: "2h 10m", lang: "IMAX", price: 330, about: "Giant mechs battle across a shattered Earth to save humanity." },
];

const SHOWTIMES = ["9:30 AM", "12:00 PM", "3:15 PM", "6:30 PM", "9:45 PM", "11:59 PM"];
const COLORS = ["#818cf8", "#c084fc", "#f472b6", "#34d399", "#fbbf24", "#60a5fa"];

// ---- STATE ----
let state = {
  step: 1,
  movie: null,
  showtime: null,
  date: null,
  selectedSeats: [],
  paymentMethod: "upi",
};

/* ======================== INIT ======================== */
document.addEventListener("DOMContentLoaded", () => {
  renderMovies(MOVIES);
  buildDateGrid();
  buildSeatMap();
  buildShowtimes();
  bindEvents();
});

/* ======================== MOVIES ======================== */
function renderMovies(list) {
  const grid = document.getElementById("moviesGrid");
  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text2);padding:4rem 0;font-size:1.1rem;">No movies found 😅</div>`;
    return;
  }
  grid.innerHTML = list.map(m => `
    <div class="movie-card" id="movieCard${m.id}" onclick="selectMovie(${m.id})">
      <div class="movie-poster" style="background:linear-gradient(135deg,${pickColor(m.id)},${pickColor(m.id + 3)})">
        <span style="z-index:1;position:relative">${m.emoji}</span>
        <div class="movie-rating-badge">⭐ ${m.imdb}</div>
        <div class="movie-lang-badge">${m.lang}</div>
      </div>
      <div class="movie-info">
        <div class="movie-title">${m.title}</div>
        <div class="movie-meta">
          <span class="movie-genre-tag">${m.genre}</span>
          <span>⏱ ${m.duration}</span>
          <span>🎭 ${m.rating}</span>
        </div>
        <div class="movie-price">From ₹${m.price}</div>
      </div>
      <div class="book-now-overlay"><span>Book Now</span></div>
    </div>
  `).join("");
}

function pickColor(id) { return COLORS[id % COLORS.length]; }

function selectMovie(id) {
  state.movie = MOVIES.find(m => m.id === id);
  document.getElementById("selectedMovieTitle").textContent = state.movie.title;
  document.getElementById("selectedMovieInfo").textContent = `${state.movie.emoji}  ${state.movie.genre.toUpperCase()} · ${state.movie.duration} · ${state.movie.rating}`;
  // Reset
  state.selectedSeats = [];
  state.showtime = null;
  state.date = null;
  clearSeatSelection();
  document.querySelectorAll(".showtime-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".date-btn").forEach(b => b.classList.remove("active"));
  updateSummaryBar();
  goToStep(2);
}

/* ======================== SEARCH & FILTER ======================== */
function bindEvents() {
  // Search
  document.getElementById("searchInput").addEventListener("input", function () {
    const q = this.value.toLowerCase();
    const genre = document.querySelector(".genre-btn.active")?.dataset.genre || "all";
    filterMovies(q, genre);
  });

  // Genre
  document.getElementById("genreFilter").addEventListener("click", e => {
    if (!e.target.classList.contains("genre-btn")) return;
    document.querySelectorAll(".genre-btn").forEach(b => b.classList.remove("active"));
    e.target.classList.add("active");
    const q = document.getElementById("searchInput").value.toLowerCase();
    filterMovies(q, e.target.dataset.genre);
  });

  // Back buttons
  document.getElementById("backToMovies").addEventListener("click", () => goToStep(1));
  document.getElementById("backToSeats").addEventListener("click", () => goToStep(2));

  // Proceed
  document.getElementById("proceedBtn").addEventListener("click", proceedToPayment);

  // Pay
  document.getElementById("payBtn").addEventListener("click", handlePayment);

  // Payment method toggle
  document.querySelectorAll('input[name="payment"]').forEach(radio => {
    radio.addEventListener("change", () => switchPaymentForm(radio.value));
  });

  // Book again
  document.getElementById("bookAgainBtn").addEventListener("click", resetApp);

  // Card number auto-format
  document.getElementById("cardNum").addEventListener("input", function () {
    let val = this.value.replace(/\D/g, "").slice(0, 16);
    this.value = val.replace(/(.{4})/g, "$1 ").trim();
  });
  document.getElementById("cardExpiry").addEventListener("input", function () {
    let val = this.value.replace(/\D/g, "").slice(0, 4);
    if (val.length > 2) val = val.slice(0, 2) + "/" + val.slice(2);
    this.value = val;
  });
}

function filterMovies(q, genre) {
  const filtered = MOVIES.filter(m => {
    const matchQ = m.title.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q);
    const matchG = genre === "all" || m.genre === genre;
    return matchQ && matchG;
  });
  renderMovies(filtered);
}

/* ======================== SHOWTIMES ======================== */
function buildShowtimes() {
  const grid = document.getElementById("showtimeGrid");
  grid.innerHTML = SHOWTIMES.map((t, i) => {
    const extra = i === 1 ? " almost-full" : "";
    return `<button class="showtime-btn${extra}" onclick="selectShowtime(this,'${t}')" id="st${i}">${t}${extra ? " 🔥" : ""}</button>`;
  }).join("");
}

function selectShowtime(btn, time) {
  document.querySelectorAll(".showtime-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  state.showtime = time;
  updateSummaryBar();
}

/* ======================== DATE GRID ======================== */
function buildDateGrid() {
  const grid = document.getElementById("dateGrid");
  const today = new Date();
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let html = "";
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : days[d.getDay()];
    const display = `${label}, ${d.getDate()} ${months[d.getMonth()]}`;
    html += `<button class="date-btn" onclick="selectDate(this,'${display}')">${label}<br><small>${d.getDate()} ${months[d.getMonth()]}</small></button>`;
  }
  grid.innerHTML = html;
}

function selectDate(btn, label) {
  document.querySelectorAll(".date-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  state.date = label;
  updateSummaryBar();
}

/* ======================== SEAT MAP ======================== */
const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const SEATS_PER_ROW = 14;
const VIP_ROWS = ["G", "H"];

function buildSeatMap() {
  const map = document.getElementById("seatMap");
  map.innerHTML = "";

  ROWS.forEach(row => {
    const rowEl = document.createElement("div");
    rowEl.className = "seat-row";

    const label = document.createElement("div");
    label.className = "row-label";
    label.textContent = row;
    rowEl.appendChild(label);

    for (let s = 1; s <= SEATS_PER_ROW; s++) {
      if (s === 8) {
        const gap = document.createElement("div");
        gap.className = "seat-gap";
        rowEl.appendChild(gap);
      }

      const seat = document.createElement("div");
      const isVip = VIP_ROWS.includes(row);
      const isOccupied = randomOccupied(row, s);
      seat.className = `seat${isVip ? " vip" : ""}${isOccupied ? " occupied" : ""}`;
      seat.dataset.id = `${row}${s}`;
      seat.dataset.price = isVip ? (state.movie?.price || 300) + 100 : (state.movie?.price || 300);

      if (!isOccupied) {
        seat.addEventListener("click", () => toggleSeat(seat));
        seat.title = `${row}${s}${isVip ? " (VIP)" : ""}`;
      }

      rowEl.appendChild(seat);
    }

    map.appendChild(rowEl);
  });
}

function randomOccupied(row, s) {
  // Deterministic pseudo-random based on row+seat
  const hash = (row.charCodeAt(0) * 31 + s * 17) % 100;
  return hash < 35;
}

function toggleSeat(seat) {
  const id = seat.dataset.id;
  if (seat.classList.contains("selected")) {
    seat.classList.remove("selected");
    seat.textContent = "";
    state.selectedSeats = state.selectedSeats.filter(s => s.id !== id);
  } else {
    if (state.selectedSeats.length >= 8) { showToast("⚠️ Max 8 seats per booking"); return; }
    seat.classList.add("selected");
    seat.textContent = "✓";
    state.selectedSeats.push({ id, price: parseInt(seat.dataset.price) });
  }
  updateSummaryBar();
}

function clearSeatSelection() {
  document.querySelectorAll(".seat.selected").forEach(s => {
    s.classList.remove("selected");
    s.textContent = "";
  });
  state.selectedSeats = [];
}

function updateSummaryBar() {
  const totalPrice = state.selectedSeats.reduce((a, s) => a + s.price, 0);
  const ids = state.selectedSeats.map(s => s.id).join(", ");
  document.getElementById("selectedSeatsDisplay").textContent =
    state.selectedSeats.length ? `Seats: ${ids}` : "No seats selected";
  document.getElementById("totalPrice").textContent = `₹${totalPrice.toLocaleString("en-IN")}`;
  // Button is always clickable to show validation toasts
  // document.getElementById("proceedBtn").disabled = false;
}

/* ======================== PROCEED TO PAYMENT ======================== */
function proceedToPayment() {
  if (!state.showtime) { showToast("⚠️ Please select a showtime"); return; }
  if (!state.date) { showToast("⚠️ Please select a date"); return; }
  if (!state.selectedSeats.length) { showToast("⚠️ Please select at least one seat"); return; }

  const m = state.movie;
  const subtotal = state.selectedSeats.reduce((a, s) => a + s.price, 0);
  const fee = Math.round(subtotal * 0.025 + 20);
  const total = subtotal + fee;

  // Populate order summary
  document.getElementById("orderTitle").textContent = m.title;
  document.getElementById("orderGenre").textContent = `${m.emoji}  ${m.genre.toUpperCase()} · ${m.lang} · ${m.rating}`;
  document.getElementById("orderDate").textContent = state.date;
  document.getElementById("orderTime").textContent = state.showtime;
  document.getElementById("orderSeats").textContent = state.selectedSeats.map(s => s.id).join(", ");
  document.getElementById("orderTickets").textContent = state.selectedSeats.length + " ticket(s)";
  document.getElementById("orderSubtotal").textContent = `₹${subtotal.toLocaleString("en-IN")}`;
  document.getElementById("orderFee").textContent = `₹${fee}`;
  document.getElementById("orderTotal").textContent = `₹${total.toLocaleString("en-IN")}`;

  // Banner color
  document.getElementById("orderMovieBanner").style.background =
    `linear-gradient(135deg, ${pickColor(m.id)}, ${pickColor(m.id + 3)})`;

  goToStep(3);
}

/* ======================== PAYMENT ======================== */
function switchPaymentForm(method) {
  state.paymentMethod = method;
  document.getElementById("upiForm").classList.toggle("hidden", method !== "upi");
  document.getElementById("cardForm").classList.toggle("hidden", method !== "card");
  document.getElementById("netForm").classList.toggle("hidden", method !== "net");
}

function handlePayment() {
  const btn = document.getElementById("payBtn");
  // Validation
  if (state.paymentMethod === "upi") {
    const upi = document.getElementById("upiInput").value.trim();
    if (!upi || !upi.includes("@")) { showToast("⚠️ Enter a valid UPI ID"); return; }
  } else if (state.paymentMethod === "card") {
    const num = document.getElementById("cardNum").value.replace(/\s/g, "");
    if (num.length < 16) { showToast("⚠️ Enter valid card number"); return; }
    if (!document.getElementById("cardExpiry").value.includes("/")) { showToast("⚠️ Enter card expiry"); return; }
    if (document.getElementById("cardCvv").value.length < 3) { showToast("⚠️ Enter valid CVV"); return; }
  } else {
    if (!document.getElementById("bankSelect").value) { showToast("⚠️ Please select a bank"); return; }
  }

  // Simulate processing
  btn.textContent = "⏳ Processing...";
  btn.disabled = true;
  setTimeout(() => { showSuccess(); btn.textContent = "🔒 Pay Now"; btn.disabled = false; }, 1800);
}

/* ======================== SUCCESS ======================== */
function showSuccess() {
  const m = state.movie;
  const total = state.selectedSeats.reduce((a, s) => a + s.price, 0);
  const fee = Math.round(total * 0.025 + 20);

  document.getElementById("ticketMovie").textContent = m.title;
  document.getElementById("ticketRating").textContent = `⭐ ${m.imdb} IMDb`;
  document.getElementById("ticketDate").textContent = state.date;
  document.getElementById("ticketTime").textContent = state.showtime;
  document.getElementById("ticketSeats").textContent = state.selectedSeats.map(s => s.id).join(", ");
  document.getElementById("ticketTotal").textContent = `₹${(total + fee).toLocaleString("en-IN")}`;

  // Generate barcode
  generateBarcode();

  goToStep(4);
  showToast("🎉 Booking confirmed! Enjoy the movie!");
}

function generateBarcode() {
  const lines = document.getElementById("barcodeLines");
  lines.innerHTML = "";
  for (let i = 0; i < 40; i++) {
    const bar = document.createElement("span");
    bar.style.height = (20 + Math.random() * 80) + "%";
    bar.style.opacity = 0.6 + Math.random() * 0.4;
    lines.appendChild(bar);
  }
  const bookingId = "CV" + Date.now().toString().slice(-8).toUpperCase();
  document.getElementById("barcodeNum").textContent = bookingId;
}

/* ======================== NAV ======================== */
function goToStep(step) {
  state.step = step;
  const pages = ["page1", "page2", "page3", "pageSuccess"];
  pages.forEach((id, i) => {
    const el = document.getElementById(id);
    if (i + 1 === step) { el.classList.remove("hidden"); el.scrollIntoView({ behavior: "smooth", block: "start" }); }
    else el.classList.add("hidden");
  });

  // Update steps bar
  document.querySelectorAll(".step").forEach(s => {
    const n = parseInt(s.dataset.step);
    s.classList.remove("active", "completed");
    if (n === step && step < 4) s.classList.add("active");
    else if (n < step && step < 4) s.classList.add("completed");
  });

  // Rebuild seat map on entering step 2 (to apply new movie pricing)
  if (step === 2) buildSeatMap();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetApp() {
  state = { step: 1, movie: null, showtime: null, date: null, selectedSeats: [], paymentMethod: "upi" };
  document.getElementById("searchInput").value = "";
  document.querySelectorAll(".genre-btn").forEach((b, i) => b.classList.toggle("active", i === 0));
  renderMovies(MOVIES);
  switchPaymentForm("upi");
  document.getElementById("upiInput").value = "";
  goToStep(1);
}

/* ======================== TOAST ======================== */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2800);
}
