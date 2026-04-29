  let currentBooking = {};
  let selectedSeat   = null;
  let currentUser    = null;
  let authToken      = localStorage.getItem('armavia_token');

  document.addEventListener('DOMContentLoaded', function() {
    const today = new Date().toISOString().split('T')[0];
    const depEl = document.getElementById('dep');
    if (depEl) { depEl.value = today; depEl.min = today; }
  });

  const cityNames = {
    EVN:'Yerevan', LWN:'Gyumri', VAG:'Vanadzor', KAP:'Kapan', SIS:'Sisian',
    STV:'Stepanavan', BRD:'Berd', GVR:'Gavar', VRD:'Vardenis', JRM:'Jermuk', MGR:'Meghri'
  };

  const flightData = {
    // ── Gyumri ──────────────────────────────
    'EVN-LWN': [{time:'07:30',arr:'08:15',price:'AMD 8,500',dur:'45 min',num:'A9-101'},
                {time:'12:00',arr:'12:45',price:'AMD 9,200',dur:'45 min',num:'A9-103'},
                {time:'18:30',arr:'19:15',price:'AMD 7,800',dur:'45 min',num:'A9-105'}],
    'LWN-EVN': [{time:'09:00',arr:'09:45',price:'AMD 8,500',dur:'45 min',num:'A9-102'},
                {time:'14:00',arr:'14:45',price:'AMD 9,000',dur:'45 min',num:'A9-104'}],
    // ── Kapan ───────────────────────────────
    'EVN-KAP': [{time:'08:00',arr:'08:55',price:'AMD 11,200',dur:'55 min',num:'A9-201'},
                {time:'15:30',arr:'16:25',price:'AMD 12,000',dur:'55 min',num:'A9-203'}],
    'KAP-EVN': [{time:'10:00',arr:'10:55',price:'AMD 11,200',dur:'55 min',num:'A9-202'}],
    // ── Vanadzor ────────────────────────────
    'EVN-VAG': [{time:'09:30',arr:'10:10',price:'AMD 7,800',dur:'40 min',num:'A9-301'}],
    'VAG-EVN': [{time:'11:30',arr:'12:10',price:'AMD 7,800',dur:'40 min',num:'A9-302'}],
    // ── Sisian ──────────────────────────────
    'EVN-SIS': [{time:'10:00',arr:'11:05',price:'AMD 13,500',dur:'65 min',num:'A9-401'}],
    'SIS-EVN': [{time:'12:30',arr:'13:35',price:'AMD 13,500',dur:'65 min',num:'A9-402'}],
    // ── Stepanavan ──────────────────────────
    'EVN-STV': [{time:'08:30',arr:'09:10',price:'AMD 7,200',dur:'40 min',num:'A9-501'},
                {time:'16:00',arr:'16:40',price:'AMD 7,200',dur:'40 min',num:'A9-503'}],
    'STV-EVN': [{time:'10:00',arr:'10:40',price:'AMD 7,200',dur:'40 min',num:'A9-502'},
                {time:'17:30',arr:'18:10',price:'AMD 7,200',dur:'40 min',num:'A9-504'}],
    // ── Berd ────────────────────────────────
    'EVN-BRD': [{time:'09:00',arr:'10:00',price:'AMD 9,800',dur:'60 min',num:'A9-601'},
                {time:'15:00',arr:'16:00',price:'AMD 9,800',dur:'60 min',num:'A9-603'}],
    'BRD-EVN': [{time:'11:00',arr:'12:00',price:'AMD 9,800',dur:'60 min',num:'A9-602'}],
    // ── Gavar ───────────────────────────────
    'EVN-GVR': [{time:'08:00',arr:'08:50',price:'AMD 8,900',dur:'50 min',num:'A9-701'},
                {time:'14:30',arr:'15:20',price:'AMD 9,500',dur:'50 min',num:'A9-703'}],
    'GVR-EVN': [{time:'10:00',arr:'10:50',price:'AMD 8,900',dur:'50 min',num:'A9-702'},
                {time:'16:30',arr:'17:20',price:'AMD 8,900',dur:'50 min',num:'A9-704'}],
    // ── Vardenis ────────────────────────────
    'EVN-VRD': [{time:'09:30',arr:'10:30',price:'AMD 10,500',dur:'60 min',num:'A9-801'},
                {time:'15:30',arr:'16:30',price:'AMD 11,000',dur:'60 min',num:'A9-803'}],
    'VRD-EVN': [{time:'11:30',arr:'12:30',price:'AMD 10,500',dur:'60 min',num:'A9-802'}],
    // ── Jermuk ──────────────────────────────
    'EVN-JRM': [{time:'08:45',arr:'09:45',price:'AMD 10,200',dur:'60 min',num:'A9-901'},
                {time:'14:00',arr:'15:00',price:'AMD 10,200',dur:'60 min',num:'A9-903'}],
    'JRM-EVN': [{time:'10:30',arr:'11:30',price:'AMD 10,200',dur:'60 min',num:'A9-902'},
                {time:'16:00',arr:'17:00',price:'AMD 10,200',dur:'60 min',num:'A9-904'}],
    // ── Meghri ──────────────────────────────
    'EVN-MGR': [{time:'07:00',arr:'08:15',price:'AMD 14,500',dur:'75 min',num:'A9-A01'},
                {time:'14:00',arr:'15:15',price:'AMD 15,000',dur:'75 min',num:'A9-A03'}],
    'MGR-EVN': [{time:'09:30',arr:'10:45',price:'AMD 14,500',dur:'75 min',num:'A9-A02'}],
  };

  // ── Aircraft type assignment per flight number prefix ─────────────────
  // L-410 (19 seats, 2+1): short routes — A9-1xx, A9-5xx
  // Beechcraft 1900D (19 seats, 1+1): medium routes — A9-2xx, A9-3xx, A9-6xx, A9-7xx
  // Saab 340 (34 seats, 1+2): longer routes — A9-4xx, A9-8xx, A9-9xx, A9-Axx
  const aircraftTypes = {
    'L-410':       { name:'Let L-410 Turbolet',   seats:19, layout:'2+1', rows:7,  cols:['A','B','C'],       exitRows:[4],     seatTypes:{A:'Window',B:'Aisle',C:'Window'} },
    'BE1900':      { name:'Beechcraft 1900D',      seats:19, layout:'1+1', rows:9,  cols:['A','C'],           exitRows:[5],     seatTypes:{A:'Window',C:'Window'}, extraRow9:'B' },
    'SAAB340':     { name:'Saab 340B',             seats:34, layout:'1+2', rows:11, cols:['A','C','D'],       exitRows:[4,9],   seatTypes:{A:'Window',C:'Aisle',D:'Window'} },
  };

  function getAircraftType(flightNum) {
    const n = flightNum.toUpperCase();
    if (/^A9-[15]/.test(n)) return 'L-410';
    if (/^A9-[2367]/.test(n)) return 'BE1900';
    return 'SAAB340';
  }

  function getTakenSeats(flightNum, ac) {
    const taken = new Set();
    let seed = flightNum.split('').reduce((a,c) => a + c.charCodeAt(0), 0);
    const maxSeats = ac.seats;
    const count = Math.floor(maxSeats * 0.3) + (seed % Math.floor(maxSeats * 0.25));
    const allSeats = [];
    for (let r = 1; r <= ac.rows; r++) {
      ac.cols.forEach(c => allSeats.push(`${r}${c}`));
      if (ac.extraRow9 && r === 9) allSeats.push(`9${ac.extraRow9}`);
    }
    for (let i = 0; i < count; i++) {
      seed = (seed * 1664525 + 1013904223) & 0xffffffff;
      taken.add(allSeats[Math.abs(seed) % allSeats.length]);
    }
    return taken;
  }

  function buildCabin(flightNum) {
    const acType = getAircraftType(flightNum);
    const ac     = aircraftTypes[acType];
    const takenSeats = getTakenSeats(flightNum, ac);
    const container  = document.getElementById('cabin-rows');
    const headerEl   = document.getElementById('col-headers');
    if (!container || !headerEl) return;
    container.innerHTML = '';
    selectedSeat = null;
    updateSeatSummary();

    // Aircraft badge (only exists on checkin page)
    const badge = document.getElementById('aircraft-badge');
    if (badge) badge.textContent = `✈ ${ac.name} · ${ac.seats} seats · ${ac.layout} config`;

    // Build column headers dynamically
    headerEl.innerHTML = '';
    const addHdr = (cls, txt='') => { const d = document.createElement('div'); d.className = cls; d.textContent = txt; headerEl.appendChild(d); };
    addHdr('col-spacer');
    if (acType === 'L-410') {
      addHdr('col-lbl','A'); addHdr('col-lbl','B');
      addHdr('col-aisle');
      addHdr('col-lbl','C');
    } else if (acType === 'BE1900') {
      addHdr('col-lbl','A');
      addHdr('col-aisle');
      addHdr('col-lbl','C');
    } else { // SAAB340
      addHdr('col-lbl','A');
      addHdr('col-aisle');
      addHdr('col-lbl','C'); addHdr('col-lbl','D');
    }
    addHdr('col-spacer');

    // Build rows
    for (let row = 1; row <= ac.rows; row++) {
      const isExit = ac.exitRows.includes(row);
      const rowDiv = document.createElement('div');
      rowDiv.className = 'seat-row';

      const rn = document.createElement('div');
      rn.className = 'row-num'; rn.textContent = row;
      rowDiv.appendChild(rn);

      if (acType === 'L-410') {
        // 2+1: AB | aisle | C
        const lg = document.createElement('div'); lg.className = 'seat-group';
        ['A','B'].forEach(c => lg.appendChild(makeSeat(row, c, takenSeats, isExit, ac)));
        rowDiv.appendChild(lg);
        const a = document.createElement('div'); a.className = isExit ? 'exit-label' : 'aisle';
        if (isExit) a.textContent = 'EXIT';
        rowDiv.appendChild(a);
        const rg = document.createElement('div'); rg.className = 'seat-group';
        rg.appendChild(makeSeat(row, 'C', takenSeats, isExit, ac));
        rowDiv.appendChild(rg);

      } else if (acType === 'BE1900') {
        // 1+1: A | aisle | C  (row 9 adds centre B)
        const lg = document.createElement('div'); lg.className = 'seat-group';
        lg.appendChild(makeSeat(row, 'A', takenSeats, isExit, ac));
        rowDiv.appendChild(lg);
        const a = document.createElement('div'); a.className = isExit ? 'exit-label' : 'aisle';
        if (isExit) a.textContent = 'EXIT';
        rowDiv.appendChild(a);
        const rg = document.createElement('div'); rg.className = 'seat-group';
        if (row === 9) rg.appendChild(makeSeat(row, 'B', takenSeats, false, ac)); // middle jump seat
        rg.appendChild(makeSeat(row, 'C', takenSeats, isExit, ac));
        rowDiv.appendChild(rg);

      } else {
        // SAAB340 1+2: A | aisle | CD
        const lg = document.createElement('div'); lg.className = 'seat-group';
        lg.appendChild(makeSeat(row, 'A', takenSeats, isExit, ac));
        rowDiv.appendChild(lg);
        const a = document.createElement('div'); a.className = isExit ? 'exit-label' : 'aisle';
        if (isExit) a.textContent = 'EXIT';
        rowDiv.appendChild(a);
        const rg = document.createElement('div'); rg.className = 'seat-group';
        ['C','D'].forEach(c => rg.appendChild(makeSeat(row, c, takenSeats, isExit, ac)));
        rowDiv.appendChild(rg);
      }

      const rn2 = document.createElement('div');
      rn2.className = 'row-num'; rn2.textContent = row;
      rowDiv.appendChild(rn2);

      container.appendChild(rowDiv);
    }
  }

  function makeSeat(row, col, takenSeats, isExit, ac) {
    const id  = `${row}${col}`;
    const btn = document.createElement('button');
    btn.className = 'seat' + (takenSeats.has(id) ? ' taken' : '') + (isExit ? ' exit-row-seat' : '');
    btn.textContent = col;
    btn.dataset.seat = id;
    if (!takenSeats.has(id)) {
      btn.onclick = () => selectSeat(id, btn);
    }
    return btn;
  }

  function selectSeat(id, btn) {
    document.querySelectorAll('.seat.selected').forEach(s => s.classList.remove('selected'));
    selectedSeat = id;
    btn.classList.add('selected');
    updateSeatSummary();
  }

  function updateSeatSummary() {
    const label = document.getElementById('selected-seat-label');
    const sub   = document.getElementById('selected-seat-sub');
    const btn   = document.getElementById('seat-continue-btn');
    if (selectedSeat) {
      const row    = selectedSeat.slice(0, -1);
      const col    = selectedSeat.slice(-1);
      const acType = currentBooking.num ? getAircraftType(currentBooking.num) : 'SAAB340';
      const ac     = aircraftTypes[acType];
      const sType  = ac.seatTypes[col] || 'Seat';
      const isExit = ac.exitRows.includes(parseInt(row));
      label.textContent = `Seat ${selectedSeat}`;
      sub.textContent   = `Row ${row} · ${sType}${isExit ? ' · Exit row' : ''}`;
      btn.classList.add('active');
    } else {
      label.textContent = '—';
      sub.textContent   = 'No seat selected';
      btn.classList.remove('active');
    }
  }

  function setTab(el) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
  }

  function searchFlights() {
    const from = document.getElementById('from').value;
    const to   = document.getElementById('to').value;
    const dep  = document.getElementById('dep').value;
    if (!from || !to) { alert('Please select departure and destination cities.'); return; }
    if (from === to)  { alert('Departure and destination cannot be the same.'); return; }

    const key = `${from}-${to}`;
    const flights = flightData[key];
    const resultsDiv = document.getElementById('results');
    const listDiv   = document.getElementById('flights-list');
    const titleDiv  = document.getElementById('results-title');

    titleDiv.textContent = `${cityNames[from]} → ${cityNames[to]} · ${dep || 'All dates'}`;
    listDiv.innerHTML = '';

    if (!flights || flights.length === 0) {
      listDiv.innerHTML = '<p style="color:var(--gray);padding:20px 0">No direct flights found for this route.</p>';
    } else {
      flights.forEach((f, i) => {
        listDiv.innerHTML += `
          <div class="flight-item" style="animation-delay:${i*0.1}s">
            <div>
              <div style="font-size:0.7rem;color:var(--gray);margin-bottom:6px">Flight ${f.num}</div>
              <div class="flight-route">
                <div><div class="city-code">${from}</div><div class="city-name">${cityNames[from]}</div></div>
                <div class="flight-line">
                  <div class="flight-duration-line">${f.dur}</div>
                  <div class="line-dot"><div class="dot"></div><div class="dash"></div><div class="dot"></div></div>
                </div>
                <div><div class="city-code">${to}</div><div class="city-name">${cityNames[to]}</div></div>
              </div>
              <div style="font-size:0.78rem;color:var(--gray);margin-top:8px">Departs ${f.time} · Arrives ${f.arr}</div>
            </div>
            <div class="flight-price-wrap">
              <div class="flight-price">${f.price}</div>
              <div class="flight-price-label">per person</div>
              <button class="book-btn" onclick="openSeatModal('${from}','${to}','${f.time}','${f.arr}','${f.price}','${f.num}')">Book Now</button>
            </div>
          </div>`;
      });
    }

    resultsDiv.classList.add('show');
    resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function quickBook(from, to) {
    document.getElementById('from').value = from;
    document.getElementById('to').value   = to;
    document.querySelector('.booking-wrap').scrollIntoView({ behavior: 'smooth' });
    setTimeout(searchFlights, 400);
  }

  function openSeatModal(from, to, time, arr, price, num) {
    // Seat selection moved to check-in — go straight to details
    currentBooking = { from, to, time, arr, price, num };
    document.getElementById('modal-desc').textContent =
      `${cityNames[from]} → ${cityNames[to]} · Flight ${num} · Departs ${time} · ${price}`;
    document.getElementById('modal-booking').style.display = 'block';
    document.getElementById('success-msg').classList.remove('show');
    document.getElementById('modal').classList.add('show');
  }

  function openModal(from, to, time, arr, price, num) {
    openSeatModal(from, to, time, arr, price, num);
  }

  function closeModal() {
    document.getElementById('modal').classList.remove('show');
  }

  async function confirmBooking() {
    const dep = document.getElementById('dep').value || new Date().toISOString().split('T')[0];

    const data = await apiPost('bookings', 'create', {
      flight_num:       currentBooking.num,
      from_city:        currentBooking.from,
      to_city:          currentBooking.to,
      dep_time:         currentBooking.time,
      arr_time:         currentBooking.arr || '',
      dep_date:         dep,
      seat:             'TBA',
      price:            currentBooking.price,
      passenger_name:   currentBooking.passengerName,
      passenger_email:  currentBooking.passengerEmail,
      passport_number:  currentBooking.passport,
    });

    document.getElementById('payment-processing').style.display = 'none';

    if (data.error) {
      document.getElementById('payment-form').style.display = 'block';
      const err = document.getElementById('payment-error');
      err.textContent = 'Booking error: ' + data.error;
      err.classList.add('show');
      return;
    }

    document.getElementById('payment-success').style.display = 'block';
    document.getElementById('payment-success-msg').innerHTML =
      `Flight <strong>${currentBooking.num}</strong> · ${cityNames[currentBooking.from]} → ${cityNames[currentBooking.to]}<br>
       Booking <strong>#${data.booking_id}</strong> saved to your account.<br>
       Complete your check-in to select a seat.`;
  }

  function proceedToPayment() {
    // Check login first — before anything else
    if (!currentUser) {
      openAuth('login');
      return;
    }

    const name     = document.getElementById('m-name').value.trim();
    const email    = document.getElementById('m-email').value.trim();
    const passport = document.getElementById('m-pass').value.trim();
    if (!name || !email || !passport) { alert('Please fill in all fields.'); return; }

    // Store passenger details on currentBooking
    currentBooking.passengerName  = name;
    currentBooking.passengerEmail = email;
    currentBooking.passport       = passport;

    // Populate payment summary
    document.getElementById('payment-summary').textContent =
      `${cityNames[currentBooking.from]} → ${cityNames[currentBooking.to]} · Flight ${currentBooking.num} · ${currentBooking.time}`;
    document.getElementById('payment-amount').textContent = currentBooking.price;

    // Pre-fill name on card if empty
    if (!document.getElementById('p-name').value)
      document.getElementById('p-name').value = name.toUpperCase();
    updateCardPreview();

    closeModal();
    document.getElementById('payment-form').style.display = 'block';
    document.getElementById('payment-processing').style.display = 'none';
    document.getElementById('payment-success').style.display = 'none';
    document.getElementById('payment-error').classList.remove('show');
    document.getElementById('payment-modal').classList.add('show');
  }

  function closePaymentModal() {
    document.getElementById('payment-modal').classList.remove('show');
    window.location.href = 'pages/my-trips.html';
  }

  function backToDetails() {
    document.getElementById('payment-modal').classList.remove('show');
    document.getElementById('modal-booking').style.display = 'block';
    document.getElementById('success-msg').classList.remove('show');
    document.getElementById('modal').classList.add('show');
  }

  // ── Card formatting helpers ───────────────
  function formatCard(input) {
    let v = input.value.replace(/\D/g, '').slice(0, 16);
    input.value = v.replace(/(.{4})/g, '$1 ').trim();
    const display = v.padEnd(16, '•').replace(/(.{4})/g, '$1 ').trim();
    document.getElementById('card-display').textContent = display;
  }

  function formatExpiry(input) {
    let v = input.value.replace(/\D/g, '').slice(0, 4);
    if (v.length >= 3) v = v.slice(0,2) + '/' + v.slice(2);
    input.value = v;
    document.getElementById('card-exp-display').textContent = v || 'MM/YY';
  }

  function updateCardPreview() {
    const name = document.getElementById('p-name').value.trim().toUpperCase() || 'FULL NAME';
    document.getElementById('card-name-display').textContent = name;
  }

  function selectCard(el, type) {
    document.querySelectorAll('.card-type-btn').forEach(b => b.classList.remove('active'));
    el.classList.add('active');
    const logos = { visa:'VISA', mastercard:'MC', amex:'AMEX' };
    document.getElementById('card-logo').textContent = logos[type] || type.toUpperCase();
  }

  async function processPayment() {
    // Demo mode — skip all validation, just process booking
    document.getElementById('payment-form').style.display = 'none';
    document.getElementById('payment-processing').style.display = 'block';
    document.getElementById('payment-error').classList.remove('show');

    await new Promise(r => setTimeout(r, 1800));
    await confirmBooking();
  }

  document.getElementById('payment-modal').addEventListener('click', function(e) {
    if (e.target === this) {
      // Only allow closing if not processing
      if (document.getElementById('payment-processing').style.display === 'none') {
        closePaymentModal();
      }
    }
  });

  // ── AUTH (PHP API) ────────────────────────────────────
  const API = 'api'; // relative path — works when file is in XAMPP htdocs/armavia/

  // Restore session on page load
  function restoreSession() {
    const saved = localStorage.getItem('armavia_user');
    if (authToken && saved) {
      try { loginSuccess(JSON.parse(saved), false); } catch(e) {}
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', restoreSession);
  } else {
    restoreSession();
  }

  async function apiPost(endpoint, params, body) {
    const url = `${API}/${endpoint}.php?action=${params}`;
    try {
      const res  = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
        },
        body: JSON.stringify(body)
      });
      const text = await res.text();
      try { return JSON.parse(text); }
      catch(e) { return { error: 'Server error: ' + text.slice(0, 120) }; }
    } catch(e) {
      return { error: 'Could not connect to server. Make sure XAMPP is running.' };
    }
  }

  async function apiGet(endpoint, params) {
    const url = `${API}/${endpoint}.php?action=${params}`;
    try {
      const res  = await fetch(url, { headers: { 'Authorization': `Bearer ${authToken}` } });
      const text = await res.text();
      try { return JSON.parse(text); }
      catch(e) { return { error: 'Server error: ' + text.slice(0, 120) }; }
    } catch(e) {
      return { error: 'Could not connect to server. Make sure XAMPP is running.' };
    }
  }

  function openAuth(tab) {
    switchAuthTab(tab || 'login');
    document.getElementById('auth-modal').classList.add('show');
  }
  function closeAuth() {
    document.getElementById('auth-modal').classList.remove('show');
  }
  function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-panel').forEach(p => p.classList.remove('show'));
    document.getElementById('atab-' + tab).classList.add('active');
    document.getElementById('panel-' + tab).classList.add('show');
    document.getElementById('login-error').classList.remove('show');
    document.getElementById('reg-error').classList.remove('show');
  }
  function togglePw(id, btn) {
    const inp = document.getElementById(id);
    if (inp.type === 'password') { inp.type = 'text'; btn.textContent = '🙈'; }
    else { inp.type = 'password'; btn.textContent = '👁'; }
  }

  async function doLogin() {
    const email = document.getElementById('login-email').value.trim();
    const pw    = document.getElementById('login-pw').value;
    const errEl = document.getElementById('login-error');
    const btn   = document.querySelector('#panel-login .auth-submit');

    if (!email || !pw) { errEl.textContent = 'Email and password are required.'; errEl.classList.add('show'); return; }

    btn.textContent = 'LOGGING IN…'; btn.disabled = true;
    const data = await apiPost('auth', 'login', { email, password: pw });
    btn.textContent = 'LOG IN'; btn.disabled = false;

    if (data.error) { errEl.textContent = data.error; errEl.classList.add('show'); return; }
    errEl.classList.remove('show');
    authToken = data.token;
    localStorage.setItem('armavia_token', authToken);
    localStorage.setItem('armavia_user', JSON.stringify(data.user));
    loginSuccess(data.user);
  }

  async function doRegister() {
    const fname = document.getElementById('reg-fname').value.trim();
    const lname = document.getElementById('reg-lname').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const pw    = document.getElementById('reg-pw').value;
    const pw2   = document.getElementById('reg-pw2').value;
    const errEl = document.getElementById('reg-error');
    const btn   = document.querySelector('#reg-form .auth-submit');

    if (!fname || !lname || !email || !pw) {
      errEl.textContent = 'Please fill in all fields.'; errEl.classList.add('show'); return;
    }
    if (pw.length < 6) {
      errEl.textContent = 'Password must be at least 6 characters.'; errEl.classList.add('show'); return;
    }
    if (pw !== pw2) {
      errEl.textContent = 'Passwords do not match.'; errEl.classList.add('show'); return;
    }
    errEl.classList.remove('show');

    btn.textContent = 'CREATING…'; btn.disabled = true;
    const data = await apiPost('auth', 'register', {
      first_name: fname, last_name: lname, email, password: pw
    });
    btn.textContent = 'CREATE ACCOUNT'; btn.disabled = false;

    if (data.error) { errEl.textContent = data.error; errEl.classList.add('show'); return; }

    authToken = data.token;
    localStorage.setItem('armavia_token', authToken);
    localStorage.setItem('armavia_user', JSON.stringify(data.user));
    document.getElementById('reg-form').style.display = 'none';
    document.getElementById('reg-success').classList.add('show');
    setTimeout(() => loginSuccess(data.user), 1400);
  }

  function loginSuccess(user, closeModal = true) {
    currentUser = user;
    if (closeModal) closeAuth();
    document.getElementById('nav-auth').style.display = 'none';
    document.getElementById('nav-user').classList.add('show');
    const initials = ((user.first_name||user.firstName||'?')[0] + (user.last_name||user.lastName||'?')[0]).toUpperCase();
    document.getElementById('nav-avatar').textContent = initials;
    document.getElementById('nav-username').textContent = user.first_name || user.firstName;
    document.getElementById('reg-form').style.display = '';
    document.getElementById('reg-success').classList.remove('show');

    // If login was triggered mid-booking, re-open the booking details modal
    if (currentBooking && currentBooking.num) {
      document.getElementById('modal-booking').style.display = 'block';
      document.getElementById('success-msg').classList.remove('show');
      document.getElementById('modal').classList.add('show');
    }
  }

  function signOut() {
    currentUser = null; authToken = null;
    localStorage.removeItem('armavia_token');
    localStorage.removeItem('armavia_user');
    document.getElementById('nav-auth').style.display = 'flex';
    document.getElementById('nav-user').classList.remove('show');
  }

  document.getElementById('modal').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
  });
  document.getElementById('auth-modal').addEventListener('click', function(e) {
    if (e.target === this) closeAuth();
  });

// ═══════════════════════════════════════════
// SCHEDULE PAGE
// ═══════════════════════════════════════════
function initSchedulePage() {
  if (!document.getElementById('schedule-body')) return;
  
  const dayLabels = ['M','T','W','T','F','S','S'];

  const schedules = [
    // Gyumri
    { num:'A9-101', from:'EVN', to:'LWN', dep:'07:30', arr:'08:15', dur:'45 min', days:[1,1,1,1,1,1,1], price:'AMD 8,500' },
    { num:'A9-103', from:'EVN', to:'LWN', dep:'12:00', arr:'12:45', dur:'45 min', days:[1,1,1,1,1,0,0], price:'AMD 9,200' },
    { num:'A9-105', from:'EVN', to:'LWN', dep:'18:30', arr:'19:15', dur:'45 min', days:[1,1,1,1,1,1,1], price:'AMD 7,800' },
    { num:'A9-102', from:'LWN', to:'EVN', dep:'09:00', arr:'09:45', dur:'45 min', days:[1,1,1,1,1,1,1], price:'AMD 8,500' },
    { num:'A9-104', from:'LWN', to:'EVN', dep:'14:00', arr:'14:45', dur:'45 min', days:[1,1,1,1,1,0,0], price:'AMD 9,000' },
    // Kapan
    { num:'A9-201', from:'EVN', to:'KAP', dep:'08:00', arr:'08:55', dur:'55 min', days:[1,0,1,0,1,1,0], price:'AMD 11,200' },
    { num:'A9-203', from:'EVN', to:'KAP', dep:'15:30', arr:'16:25', dur:'55 min', days:[0,1,0,1,0,0,1], price:'AMD 12,000' },
    { num:'A9-202', from:'KAP', to:'EVN', dep:'10:00', arr:'10:55', dur:'55 min', days:[1,0,1,0,1,1,0], price:'AMD 11,200' },
    // Vanadzor
    { num:'A9-301', from:'EVN', to:'VAG', dep:'09:30', arr:'10:10', dur:'40 min', days:[1,0,1,0,1,0,0], price:'AMD 7,800' },
    { num:'A9-302', from:'VAG', to:'EVN', dep:'11:30', arr:'12:10', dur:'40 min', days:[1,0,1,0,1,0,0], price:'AMD 7,800' },
    // Sisian
    { num:'A9-401', from:'EVN', to:'SIS', dep:'10:00', arr:'11:05', dur:'65 min', days:[0,1,0,0,1,0,0], price:'AMD 13,500' },
    { num:'A9-402', from:'SIS', to:'EVN', dep:'12:30', arr:'13:35', dur:'65 min', days:[0,1,0,0,1,0,0], price:'AMD 13,500' },
    // Stepanavan
    { num:'A9-501', from:'EVN', to:'STV', dep:'08:30', arr:'09:10', dur:'40 min', days:[1,1,1,1,1,1,0], price:'AMD 7,200' },
    { num:'A9-503', from:'EVN', to:'STV', dep:'16:00', arr:'16:40', dur:'40 min', days:[1,1,1,1,1,0,0], price:'AMD 7,200' },
    { num:'A9-502', from:'STV', to:'EVN', dep:'10:00', arr:'10:40', dur:'40 min', days:[1,1,1,1,1,1,0], price:'AMD 7,200' },
    { num:'A9-504', from:'STV', to:'EVN', dep:'17:30', arr:'18:10', dur:'40 min', days:[1,1,1,1,1,0,0], price:'AMD 7,200' },
    // Berd
    { num:'A9-601', from:'EVN', to:'BRD', dep:'09:00', arr:'10:00', dur:'60 min', days:[1,0,1,0,1,1,0], price:'AMD 9,800' },
    { num:'A9-603', from:'EVN', to:'BRD', dep:'15:00', arr:'16:00', dur:'60 min', days:[0,1,0,1,0,0,1], price:'AMD 9,800' },
    { num:'A9-602', from:'BRD', to:'EVN', dep:'11:00', arr:'12:00', dur:'60 min', days:[1,0,1,0,1,1,0], price:'AMD 9,800' },
    // Gavar
    { num:'A9-701', from:'EVN', to:'GVR', dep:'08:00', arr:'08:50', dur:'50 min', days:[1,0,1,1,1,1,0], price:'AMD 8,900' },
    { num:'A9-703', from:'EVN', to:'GVR', dep:'14:30', arr:'15:20', dur:'50 min', days:[1,0,1,1,0,0,1], price:'AMD 9,500' },
    { num:'A9-702', from:'GVR', to:'EVN', dep:'10:00', arr:'10:50', dur:'50 min', days:[1,0,1,1,1,1,0], price:'AMD 8,900' },
    { num:'A9-704', from:'GVR', to:'EVN', dep:'16:30', arr:'17:20', dur:'50 min', days:[1,0,1,1,0,0,1], price:'AMD 8,900' },
    // Vardenis
    { num:'A9-801', from:'EVN', to:'VRD', dep:'09:30', arr:'10:30', dur:'60 min', days:[0,1,0,1,0,1,0], price:'AMD 10,500' },
    { num:'A9-803', from:'EVN', to:'VRD', dep:'15:30', arr:'16:30', dur:'60 min', days:[1,0,0,0,1,0,0], price:'AMD 11,000' },
    { num:'A9-802', from:'VRD', to:'EVN', dep:'11:30', arr:'12:30', dur:'60 min', days:[0,1,0,1,0,1,0], price:'AMD 10,500' },
    // Jermuk
    { num:'A9-901', from:'EVN', to:'JRM', dep:'08:45', arr:'09:45', dur:'60 min', days:[1,0,1,0,1,1,0], price:'AMD 10,200' },
    { num:'A9-903', from:'EVN', to:'JRM', dep:'14:00', arr:'15:00', dur:'60 min', days:[0,1,0,1,0,0,1], price:'AMD 10,200' },
    { num:'A9-902', from:'JRM', to:'EVN', dep:'10:30', arr:'11:30', dur:'60 min', days:[1,0,1,0,1,1,0], price:'AMD 10,200' },
    { num:'A9-904', from:'JRM', to:'EVN', dep:'16:00', arr:'17:00', dur:'60 min', days:[0,1,0,1,0,0,1], price:'AMD 10,200' },
    // Meghri
    { num:'A9-A01', from:'EVN', to:'MGR', dep:'07:00', arr:'08:15', dur:'75 min', days:[1,0,1,0,0,1,0], price:'AMD 14,500' },
    { num:'A9-A03', from:'EVN', to:'MGR', dep:'14:00', arr:'15:15', dur:'75 min', days:[0,0,0,1,0,0,1], price:'AMD 15,000' },
    { num:'A9-A02', from:'MGR', to:'EVN', dep:'09:30', arr:'10:45', dur:'75 min', days:[1,0,1,0,0,1,0], price:'AMD 14,500' },
  ];

  window.renderTable = function renderTable() {
    const ff = document.getElementById('filter-from')?.value || '';
    const ft = document.getElementById('filter-to')?.value || '';
    const filtered = schedules.filter(s => (!ff || s.from === ff) && (!ft || s.to === ft));
    const tbody = document.getElementById('schedule-body');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;color:var(--gray);padding:30px">No flights found for this route.</td></tr>`;
      return;
    }
    tbody.innerHTML = filtered.map(s => `
      <tr>
        <td class="col-flight"><span class="flight-badge">${s.num}</span></td>
        <td class="col-route"><strong>${s.from}</strong> <span style="color:var(--gray);font-size:0.75rem">${cityNames[s.from]}</span></td>
        <td class="col-route"><strong>${s.to}</strong> <span style="color:var(--gray);font-size:0.75rem">${cityNames[s.to]}</span></td>
        <td class="col-time"><strong>${s.dep}</strong></td>
        <td class="col-time"><strong>${s.arr}</strong></td>
        <td class="col-dur" style="color:var(--gray)">${s.dur}</td>
        <td class="col-days">${s.days.map((d,i) => `<span class="day-badge${d?'':' off'}">${dayLabels[i]}</span>`).join('')}</td>
        <td class="col-price" style="color:var(--orange);font-weight:700">${s.price}</td>
        <td class="col-book"><a href="index.html" class="book-sm">Book</a></td>
      </tr>
    `).join('');
  }

  window.resetFilters = function resetFilters() {
    document.getElementById('filter-from').value = '';
    document.getElementById('filter-to').value = '';
    renderTable();
  }

  renderTable();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSchedulePage);
} else {
  initSchedulePage();
}

// ═══════════════════════════════════════════
// CONTACT PAGE
// ═══════════════════════════════════════════
if (document.getElementById('faq-list')) {
  const faqs = [
    { q: 'How do I cancel my booking?', a: 'Log in to your account, go to My Trips, and click "Cancel Booking" next to the relevant flight. Cancellations made 24+ hours before departure are eligible for a full refund.' },
    { q: 'What is the baggage allowance?', a: 'Domestic flights allow 1 carry-on bag (up to 7kg) and 1 checked bag (up to 20kg) included in the ticket price. Additional bags can be purchased at check-in.' },
    { q: 'Can I change my seat after booking?', a: 'Seat changes can be made up to 2 hours before departure via our customer support line or at the airport ticket counter.' },
    { q: 'How early should I arrive at the airport?', a: 'We recommend arriving at least 60 minutes before domestic departures. Check-in closes 30 minutes before departure.' },
    { q: 'Is there a meal service on board?', a: 'Light refreshments are provided on flights over 45 minutes. Water and snacks are complimentary on all ArmAvia domestic flights.' },
  ];

  const faqList = document.getElementById('faq-list');
  faqList.innerHTML = faqs.map((f, i) => `
    <div class="faq-item" id="faq-${i}">
      <div class="faq-q" onclick="toggleFaq(${i})">${f.q}<span class="faq-chevron">▼</span></div>
      <div class="faq-a">${f.a}</div>
    </div>
  `).join('');

  function toggleFaq(i) {
    const item = document.getElementById('faq-'+i);
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(el => el.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  }

  function sendMessage() {
    const name    = document.getElementById('c-name').value.trim();
    const email   = document.getElementById('c-email').value.trim();
    const subject = document.getElementById('c-subject').value;
    const message = document.getElementById('c-message').value.trim();
    const errEl   = document.getElementById('form-error');
    if (!name || !email || !subject || !message) {
      errEl.textContent = 'Please fill in all fields.'; errEl.style.display = 'block'; return;
    }
    if (!email.includes('@')) {
      errEl.textContent = 'Please enter a valid email.'; errEl.style.display = 'block'; return;
    }
    errEl.style.display = 'none';
    document.getElementById('contact-form-wrap').style.display = 'none';
    document.getElementById('msg-sent').classList.add('show');
  }

  function resetForm() {
    ['c-name','c-email','c-message'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('c-subject').value = '';
    document.getElementById('contact-form-wrap').style.display = 'block';
    document.getElementById('msg-sent').classList.remove('show');
  }
}

// ═══════════════════════════════════════════
// MY TRIPS PAGE
// ═══════════════════════════════════════════
if (document.getElementById('trips-list')) {
  let allTrips = [];

  (function initTrips() {
    const saved = localStorage.getItem('armavia_user');
    if (authToken && saved) {
      try {
        const u = JSON.parse(saved);
        loginSuccess(u, false);
        loadTrips();
      } catch(e) { showNotLoggedIn(); }
    } else {
      showNotLoggedIn();
    }
  })();

  function showNotLoggedIn() {
    document.getElementById('not-logged-in').style.display = 'block';
    document.getElementById('trips-loading').style.display = 'none';
    document.getElementById('trips-content').style.display = 'none';
  }

  async function loadTrips() {
    document.getElementById('not-logged-in').style.display = 'none';
    document.getElementById('trips-loading').style.display = 'block';
    document.getElementById('trips-content').style.display = 'none';
    try {
      const res = await fetch(`${API}/bookings.php?action=list`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const data = await res.json();
      allTrips = data.bookings || [];
      renderTrips(allTrips);
    } catch(e) {
      document.getElementById('trips-loading').innerHTML = '<p style="color:var(--gray);text-align:center;padding:40px">Could not load trips. Make sure XAMPP is running.</p>';
    }
  }

  function renderTrips(trips) {
    document.getElementById('trips-loading').style.display = 'none';
    document.getElementById('trips-content').style.display = 'block';
    const list = document.getElementById('trips-list');
    if (!trips.length) {
      list.innerHTML = `<div class="trips-empty">
        <div class="empty-icon">🎫</div>
        <h3>NO TRIPS YET</h3>
        <p style="margin-bottom:20px">You haven't booked any flights yet.</p>
        <a href="index.html" class="nav-btn" style="text-decoration:none;display:inline-block;padding:10px 24px">Book a Flight</a>
      </div>`;
      return;
    }
    list.innerHTML = trips.map((t, i) => `
      <div class="trip-card ${t.status}" style="animation-delay:${i*0.07}s" id="trip-${t.id}">
        <div>
          <div class="trip-route">${t.from_city} <span class="trip-arrow">→</span> ${t.to_city}</div>
          <div style="font-size:0.8rem;color:var(--gray);margin:4px 0 8px">${cityNames[t.from_city]||t.from_city} → ${cityNames[t.to_city]||t.to_city}</div>
          <div class="trip-meta">
            <span>✈ <strong>${t.flight_num}</strong></span>
            <span>📅 <strong>${t.dep_date}</strong></span>
            <span>🕐 <strong>${t.dep_time}</strong></span>
            ${t.checked_in_seat ? `<span>💺 <strong>Seat ${t.checked_in_seat}</strong></span>` : `<span style="color:var(--gray);font-size:0.8rem">💺 Seat — select at check-in</span>`}
            <span>👤 <strong>${t.passenger_name}</strong></span>
          </div>
          <div style="margin-top:10px">
            <span class="trip-badge badge-${t.status}">${t.status}</span>
            <span style="font-size:0.7rem;color:var(--gray);margin-left:10px">Booking #${t.id}</span>
          </div>
        </div>
        <div class="trip-actions">
          <div class="trip-price">${t.price}</div>
          ${t.status === 'confirmed' ? `<button class="cancel-btn" onclick="cancelTrip(${t.id})">Cancel Booking</button>` : ''}
        </div>
      </div>
    `).join('');
  }

  function filterTrips(status, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filtered = status === 'all' ? allTrips : allTrips.filter(t => t.status === status);
    renderTrips(filtered);
  }

  async function cancelTrip(id) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    const res = await fetch(`${API}/bookings.php?action=cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
      body: JSON.stringify({ booking_id: id })
    });
    const data = await res.json();
    if (data.error) { alert(data.error); return; }
    const trip = allTrips.find(t => t.id == id);
    if (trip) trip.status = 'cancelled';
    renderTrips(allTrips);
  }
}

// ═══════════════════════════════════════════
// CHECK-IN PAGE
// ═══════════════════════════════════════════
if (document.getElementById('step1-section')) {
  const seatTypesMap = {
    'L-410':   {A:'Window',B:'Aisle',C:'Window'},
    'BE1900':  {A:'Window',B:'Middle',C:'Window'},
    'SAAB340': {A:'Window',C:'Aisle',D:'Window'},
  };

  let ciBooking = null;
  let ciSeat    = null;

  function setStep(n) {
    for (let i = 1; i <= 4; i++) {
      const el = document.getElementById('cs' + i);
      el.classList.remove('active','done');
      if (i < n)      el.classList.add('done');
      else if (i===n) el.classList.add('active');
    }
    ['step1-section','step2-section','step3-section','step4-section'].forEach((id,idx) => {
      document.getElementById(id).style.display = (idx+1 === n) ? 'block' : 'none';
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function findBooking() {
    const num  = document.getElementById('booking-num').value.trim();
    const last = document.getElementById('lookup-lastname').value.trim().toLowerCase();
    const errEl = document.getElementById('lookup-error');
    const btn   = document.getElementById('lookup-btn');
    if (!num || !last) { errEl.textContent = 'Please enter your booking number and last name.'; errEl.style.display = 'block'; return; }
    btn.textContent = 'SEARCHING…'; btn.disabled = true;
    errEl.style.display = 'none';
    try {
      const res  = await fetch(`${API}/bookings.php?action=lookup&id=${encodeURIComponent(num)}&last=${encodeURIComponent(last)}`);
      const data = await res.json();
      btn.textContent = 'FIND BOOKING'; btn.disabled = false;
      if (data.error) { errEl.textContent = data.error; errEl.style.display = 'block'; return; }
      loadBookingStep2(data.booking);
    } catch(e) {
      btn.textContent = 'FIND BOOKING'; btn.disabled = false;
      errEl.textContent = 'Could not connect to server. Make sure XAMPP is running.';
      errEl.style.display = 'block';
    }
  }

  function loadBookingStep2(b) {
    ciBooking = b; ciSeat = null;
    document.getElementById('ci-from').textContent      = b.from_city;
    document.getElementById('ci-fromname').textContent  = cityNames[b.from_city] || b.from_city;
    document.getElementById('ci-to').textContent        = b.to_city;
    document.getElementById('ci-toname').textContent    = cityNames[b.to_city] || b.to_city;
    document.getElementById('ci-flight').textContent    = b.flight_num;
    document.getElementById('ci-bookingid').textContent = '#' + b.id;
    document.getElementById('ci-passenger').textContent = b.passenger_name;
    document.getElementById('ci-date').textContent      = b.dep_date;
    document.getElementById('ci-time').textContent      = b.dep_time;
    document.getElementById('ci-status').textContent    = b.status;
    document.getElementById('ci-status').className      = 'trip-badge badge-' + b.status;
    buildCheckinCabin(b.flight_num, b.checked_in_seat || b.seat);
    setStep(2);
  }

  function buildCheckinCabin(flightNum, currentSeat) {
    const acType     = getAircraftType(flightNum);
    const ac         = aircraftTypes[acType];
    const takenSeats = getCheckinTakenSeats(flightNum, ac);
    const container  = document.getElementById('ci-cabin-rows');
    container.innerHTML = '';
    ciSeat = null;
    updateCiSummary();

    for (let row = 1; row <= ac.rows; row++) {
      const isExit = ac.exitRows.includes(row);
      const rowDiv = document.createElement('div');
      rowDiv.className = 'seat-row';
      const rn = document.createElement('div'); rn.className = 'row-num'; rn.textContent = row;
      rowDiv.appendChild(rn);

      if (acType === 'L-410') {
        const lg = document.createElement('div'); lg.className = 'seat-group';
        ['A','B'].forEach(c => lg.appendChild(makeCiSeat(row, c, takenSeats, isExit, currentSeat)));
        rowDiv.appendChild(lg);
        const a = document.createElement('div'); a.className = isExit ? 'exit-label' : 'aisle';
        if (isExit) a.textContent = 'EXIT';
        rowDiv.appendChild(a);
        const rg = document.createElement('div'); rg.className = 'seat-group';
        rg.appendChild(makeCiSeat(row, 'C', takenSeats, isExit, currentSeat));
        rowDiv.appendChild(rg);
      } else if (acType === 'BE1900') {
        const lg = document.createElement('div'); lg.className = 'seat-group';
        lg.appendChild(makeCiSeat(row, 'A', takenSeats, isExit, currentSeat));
        rowDiv.appendChild(lg);
        const a = document.createElement('div'); a.className = isExit ? 'exit-label' : 'aisle';
        if (isExit) a.textContent = 'EXIT';
        rowDiv.appendChild(a);
        const rg = document.createElement('div'); rg.className = 'seat-group';
        if (row === 9) rg.appendChild(makeCiSeat(row, 'B', takenSeats, false, currentSeat));
        rg.appendChild(makeCiSeat(row, 'C', takenSeats, isExit, currentSeat));
        rowDiv.appendChild(rg);
      } else {
        const lg = document.createElement('div'); lg.className = 'seat-group';
        lg.appendChild(makeCiSeat(row, 'A', takenSeats, isExit, currentSeat));
        rowDiv.appendChild(lg);
        const a = document.createElement('div'); a.className = isExit ? 'exit-label' : 'aisle';
        if (isExit) a.textContent = 'EXIT';
        rowDiv.appendChild(a);
        const rg = document.createElement('div'); rg.className = 'seat-group';
        ['C','D'].forEach(c => rg.appendChild(makeCiSeat(row, c, takenSeats, isExit, currentSeat)));
        rowDiv.appendChild(rg);
      }

      const rn2 = document.createElement('div'); rn2.className = 'row-num'; rn2.textContent = row;
      rowDiv.appendChild(rn2);
      container.appendChild(rowDiv);
    }
  }

  function makeCiSeat(row, col, takenSeats, isExit, currentSeat) {
    const id  = `${row}${col}`;
    const btn = document.createElement('button');
    const isCurrent = (id === currentSeat);
    const isTaken   = takenSeats.has(id) && !isCurrent;
    let cls = 'seat';
    if (isTaken)   cls += ' taken';
    if (isExit)    cls += ' exit-row-seat';
    if (isCurrent) cls += ' seat-current';
    btn.className = cls; btn.textContent = col; btn.dataset.seat = id;
    if (isCurrent) { btn.style.background='rgba(0,150,255,0.25)'; btn.style.borderColor='rgba(0,150,255,0.6)'; btn.style.color='#5bc8ff'; }
    if (!isTaken) { btn.onclick = () => selectCiSeat(id, btn); }
    return btn;
  }

  function selectCiSeat(id, btn) {
    document.querySelectorAll('#ci-cabin-rows .seat.selected').forEach(s => s.classList.remove('selected'));
    ciSeat = id; btn.classList.add('selected'); updateCiSummary();
  }

  function updateCiSummary() {
    const label = document.getElementById('ci-selected-label');
    const sub   = document.getElementById('ci-selected-sub');
    const btn   = document.getElementById('ci-continue-btn');
    if (ciSeat) {
      const col    = ciSeat.slice(-1); const row = ciSeat.slice(0,-1);
      const acType = ciBooking ? getAircraftType(ciBooking.flight_num) : 'SAAB340';
      const isExit = aircraftTypes[acType].exitRows.includes(parseInt(row));
      label.textContent = `Seat ${ciSeat}`;
      sub.textContent   = `Row ${row} · ${(seatTypesMap[acType]||{})[col] || 'Seat'}${isExit ? ' · Exit row' : ''}`;
      btn.classList.add('active');
    } else {
      label.textContent = '—'; sub.textContent = 'No seat selected'; btn.classList.remove('active');
    }
  }

  function getCheckinTakenSeats(flightNum, ac) {
    const taken = new Set();
    let seed = flightNum.split('').reduce((a,c) => a + c.charCodeAt(0), 0);
    const allSeats = [];
    for (let r = 1; r <= ac.rows; r++) {
      ac.cols.forEach(c => allSeats.push(`${r}${c}`));
      if (ac.extraRow9 && r === 9) allSeats.push(`9${ac.extraRow9}`);
    }
    const count = Math.floor(ac.seats * 0.3) + (seed % Math.floor(ac.seats * 0.25));
    for (let i = 0; i < count; i++) {
      seed = (seed * 1664525 + 1013904223) & 0xffffffff;
      taken.add(allSeats[Math.abs(seed) % allSeats.length]);
    }
    return taken;
  }

  function goToConfirm() {
    if (!ciSeat) return;
    const col = ciSeat.slice(-1); const row = ciSeat.slice(0,-1);
    const acType = getAircraftType(ciBooking.flight_num);
    const isExit = aircraftTypes[acType].exitRows.includes(parseInt(row));
    document.getElementById('conf-flight').textContent    = ciBooking.flight_num;
    document.getElementById('conf-route').textContent     = `${ciBooking.from_city} → ${ciBooking.to_city}`;
    document.getElementById('conf-date').textContent      = `${ciBooking.dep_date} · ${ciBooking.dep_time}`;
    document.getElementById('conf-passenger').textContent = ciBooking.passenger_name;
    document.getElementById('conf-seat').textContent      = ciSeat;
    document.getElementById('conf-seattype').textContent  = `${(seatTypesMap[acType]||{})[col] || 'Seat'}${isExit ? ' · Exit row' : ''}`;
    document.getElementById('confirm-error').style.display = 'none';
    setStep(3);
  }

  function backToSeat() { setStep(2); }

  async function doCheckin() {
    const btn   = document.getElementById('checkin-btn');
    const errEl = document.getElementById('confirm-error');
    errEl.style.display = 'none';
    btn.textContent = 'CHECKING IN…'; btn.disabled = true;
    try {
      const res  = await fetch(`${API}/bookings.php?action=checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}) },
        body: JSON.stringify({ booking_id: ciBooking.id, seat: ciSeat })
      });
      const data = await res.json();
      btn.textContent = '✅ CONFIRM CHECK-IN'; btn.disabled = false;
      if (data.error) { errEl.textContent = data.error; errEl.style.display = 'block'; return; }
      showBoardingPass(data);
    } catch(e) {
      btn.textContent = '✅ CONFIRM CHECK-IN'; btn.disabled = false;
      errEl.textContent = 'Could not connect to server.'; errEl.style.display = 'block';
    }
  }

  function showBoardingPass(data) {
    const b = ciBooking;
    const col = ciSeat.slice(-1); const row = ciSeat.slice(0,-1);
    const acType = getAircraftType(b.flight_num);
    const ac     = aircraftTypes[acType];
    const isExit = ac.exitRows.includes(parseInt(row));
    document.getElementById('bp-from').textContent      = b.from_city;
    document.getElementById('bp-fromname').textContent  = cityNames[b.from_city] || b.from_city;
    document.getElementById('bp-to').textContent        = b.to_city;
    document.getElementById('bp-toname').textContent    = cityNames[b.to_city] || b.to_city;
    document.getElementById('bp-passenger').textContent = b.passenger_name.toUpperCase();
    document.getElementById('bp-flight').textContent    = b.flight_num;
    document.getElementById('bp-date').textContent      = b.dep_date;
    document.getElementById('bp-time').textContent      = b.dep_time;
    document.getElementById('bp-seat').textContent      = ciSeat;
    document.getElementById('bp-seattype').textContent  = `${(seatTypesMap[acType]||{})[col] || 'Seat'}${isExit ? ' · Exit row' : ''}`;
    document.getElementById('bp-ref').textContent       = '#' + b.id;
    document.getElementById('bp-checkin-time').textContent = new Date().toLocaleTimeString('en-GB', {hour:'2-digit',minute:'2-digit'});

    const barcodeEl = document.getElementById('bp-barcode');
    const barText   = `ARMAVIA${b.flight_num}${b.id}${ciSeat}`.replace(/-/g,'');
    barcodeEl.innerHTML = '';
    let seed = barText.split('').reduce((a,c) => a + c.charCodeAt(0), 42);
    for (let i = 0; i < 60; i++) {
      seed = (seed * 1664525 + 1013904223) & 0xffffffff;
      const bar = document.createElement('div');
      bar.className = 'bp-bar';
      bar.style.height  = (20 + Math.abs(seed % 30)) + 'px';
      bar.style.width   = (Math.abs(seed % 3) < 1 ? '4px' : '2px');
      bar.style.opacity = 0.5 + (Math.abs(seed % 50) / 100);
      barcodeEl.appendChild(bar);
    }
    document.getElementById('bp-barcode-text').textContent = barText;
    setStep(4);
  }
}

// ═══════════════════════════════════════════
// ADMIN PAGE
// ═══════════════════════════════════════════
if (document.getElementById('admin-login-section')) {
  let adminToken = sessionStorage.getItem('armavia_admin_token');

  if (adminToken) showDashboard();

  async function doAdminLogin() {
    const user  = document.getElementById('admin-user').value.trim();
    const pass  = document.getElementById('admin-pass').value;
    const errEl = document.getElementById('admin-login-error');
    const btn   = document.querySelector('#admin-login-section .auth-submit');
    if (!user || !pass) { errEl.textContent='Enter username and password.'; errEl.style.display='block'; return; }
    btn.textContent = 'LOGGING IN…'; btn.disabled = true;
    try {
      const res  = await fetch(`${API}/admin.php?action=login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user, password: pass })
      });
      const data = await res.json();
      btn.textContent = 'LOG IN'; btn.disabled = false;
      if (data.error) { errEl.textContent = data.error; errEl.style.display='block'; return; }
      adminToken = data.token;
      sessionStorage.setItem('armavia_admin_token', adminToken);
      errEl.style.display = 'none';
      showDashboard();
    } catch(e) {
      btn.textContent = 'LOG IN'; btn.disabled = false;
      errEl.textContent = 'Could not connect. Make sure XAMPP is running.'; errEl.style.display = 'block';
    }
  }

  function showDashboard() {
    document.getElementById('admin-login-section').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'block';
    document.getElementById('admin-badge').style.display = 'inline';
    document.getElementById('admin-logout-btn').style.display = 'inline-block';
    loadStats(); loadBookings();
  }

  function adminLogout() {
    sessionStorage.removeItem('armavia_admin_token'); adminToken = null;
    document.getElementById('admin-login-section').style.display = 'block';
    document.getElementById('admin-dashboard').style.display = 'none';
    document.getElementById('admin-badge').style.display = 'none';
    document.getElementById('admin-logout-btn').style.display = 'none';
  }

  async function adminGet(action) {
    const res = await fetch(`${API}/admin.php?action=${action}`, { headers: { 'Authorization': `Bearer ${adminToken}` } });
    return res.json();
  }

  async function loadStats() {
    const data = await adminGet('stats');
    if (data.error) return;
    document.getElementById('s-total').textContent     = data.total_bookings;
    document.getElementById('s-confirmed').textContent = data.confirmed;
    document.getElementById('s-users').textContent     = data.total_users;
    document.getElementById('s-today').textContent     = data.today_bookings;
  }

  async function loadBookings() {
    const data  = await adminGet('bookings');
    const tbody = document.getElementById('bookings-tbody');
    if (data.error || !data.bookings) {
      tbody.innerHTML = `<tr><td colspan="10" style="color:var(--gray);text-align:center;padding:20px">${data.error || 'No bookings.'}</td></tr>`; return;
    }
    if (!data.bookings.length) {
      tbody.innerHTML = '<tr><td colspan="10" style="color:var(--gray);text-align:center;padding:20px">No bookings yet.</td></tr>'; return;
    }
    tbody.innerHTML = data.bookings.map(b => `
      <tr>
        <td style="color:var(--gray)">#${b.id}</td>
        <td><div style="font-weight:600">${b.passenger_name}</div><div style="font-size:0.72rem;color:var(--gray)">${b.passenger_email}</div></td>
        <td><span class="flight-badge">${b.flight_num}</span></td>
        <td><strong>${b.from_city}</strong> → <strong>${b.to_city}</strong></td>
        <td>${b.dep_date} <span style="color:var(--gray)">${b.dep_time}</span></td>
        <td style="color:var(--orange);font-weight:700">${b.seat}</td>
        <td style="color:var(--orange)">${b.price}</td>
        <td><span class="trip-badge badge-${b.status}">${b.status}</span></td>
        <td style="color:var(--gray);font-size:0.75rem">${b.booked_at.slice(0,16)}</td>
        <td>${b.status === 'confirmed' ? `<button class="cancel-btn" onclick="adminCancel(${b.id}, this)">Cancel</button>` : '—'}</td>
      </tr>
    `).join('');
  }

  async function loadUsers() {
    const data  = await adminGet('users');
    const tbody = document.getElementById('users-tbody');
    if (data.error || !data.users) {
      tbody.innerHTML = `<tr><td colspan="5" style="color:var(--gray);text-align:center;padding:20px">${data.error || 'No users.'}</td></tr>`; return;
    }
    tbody.innerHTML = data.users.map(u => `
      <tr>
        <td style="color:var(--gray)">#${u.id}</td>
        <td><strong>${u.first_name} ${u.last_name}</strong></td>
        <td style="color:var(--gray)">${u.email}</td>
        <td><span style="color:var(--orange);font-weight:700">${u.booking_count}</span></td>
        <td style="color:var(--gray);font-size:0.75rem">${u.created_at.slice(0,10)}</td>
      </tr>
    `).join('');
  }

  async function adminCancel(id, btn) {
    if (!confirm(`Cancel booking #${id}?`)) return;
    btn.textContent = '…'; btn.disabled = true;
    const res  = await fetch(`${API}/admin.php?action=cancel_booking`, {
      method: 'POST',
      headers: { 'Content-Type':'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({ booking_id: id })
    });
    const data = await res.json();
    if (data.error) { alert(data.error); btn.textContent='Cancel'; btn.disabled=false; return; }
    loadBookings(); loadStats();
  }

  function showTab(tab, el) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    document.getElementById('tab-bookings').style.display = tab === 'bookings' ? 'block' : 'none';
    document.getElementById('tab-users').style.display    = tab === 'users'    ? 'block' : 'none';
    if (tab === 'users') loadUsers();
  }
}
