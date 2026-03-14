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
  (function restoreSession() {
    const saved = localStorage.getItem('armavia_user');
    if (authToken && saved) {
      try { loginSuccess(JSON.parse(saved), false); } catch(e) {}
    }
  })();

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
