/* ══════════════════════════════════════════════
   QUANTITY MEASUREMENT APP — app.js
   ══════════════════════════════════════════════ */

/* ══════════════════════════════════════════════
   USER STORE & TOASTS
   ══════════════════════════════════════════════ */
function getUsers() { try { return JSON.parse(localStorage.getItem('obs_users') || '[]'); } catch { return []; } }
function saveUsers(users) { localStorage.setItem('obs_users', JSON.stringify(users)); }
function findUser(email) { return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()); }

let toastTimer;
function showToast(msg, type = 'info') {
  const toast = document.getElementById('toast');
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  if (document.getElementById('toastIcon')) document.getElementById('toastIcon').textContent = icons[type] || '';
  if (document.getElementById('toastMsg')) document.getElementById('toastMsg').textContent  = msg;
  if (toast) {
    toast.className = 'show ' + type;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.className = ''; }, 3200);
  }
}

/* ══════════════════════════════════════════════
   AUTH UI LOGIC
   ══════════════════════════════════════════════ */
function switchTab(tab) {
  if (document.getElementById(tab + 'Form')) {
    ['login', 'signup'].forEach(t => {
      document.getElementById(t + 'Form').classList.toggle('active', t === tab);
      document.getElementById(t + 'Tab').classList.toggle('active',  t === tab);
    });
    if (tab === 'login') resetSignup(); else resetLogin();
  }
}

function resetSignup() {
  const fields = document.getElementById('signupFields'); if (fields) fields.style.display = '';
  const success = document.getElementById('signupSuccess'); if (success) success.classList.remove('show');
  ['signupName', 'signupEmail', 'signupPw', 'signupMobile'].forEach(id => {
    const el = document.getElementById(id); if(el) { el.value = ''; el.type = id === 'signupPw' ? 'password' : el.type; el.classList.remove('ok', 'err'); }
  });
  ['signupNameErr', 'signupEmailErr', 'signupPwErr', 'signupMobileErr'].forEach(id => {
    const errEl = document.getElementById(id); if(errEl) errEl.classList.remove('show');
  });
  const pwLabel = document.getElementById('pwLabel'); if (pwLabel) pwLabel.textContent = '';
  [1, 2, 3, 4].forEach(i => { const bar = document.getElementById('bar' + i); if (bar) bar.style.background = ''; });
}

function resetLogin() {
  const fields = document.getElementById('loginFields'); if (fields) fields.style.display = '';
  const success = document.getElementById('loginSuccess'); if (success) success.classList.remove('show');
  ['loginEmail', 'loginPw'].forEach(id => {
    const el = document.getElementById(id); if(el) { el.value = ''; el.type = id === 'loginPw' ? 'password' : el.type; el.classList.remove('ok', 'err'); }
  });
  ['loginEmailErr', 'loginPwErr'].forEach(id => {
    const errEl = document.getElementById(id); if(errEl) errEl.classList.remove('show');
  });
}

const EYE_OPEN = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_CLOSED = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
function togglePw(inputId, btn) { const input = document.getElementById(inputId); if(!input) return; const show = input.type === 'password'; input.type = show ? 'text' : 'password'; btn.innerHTML = show ? EYE_OPEN : EYE_CLOSED; }

function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
function isPhone(v) { return /^\+?[\d\s\-]{10,15}$/.test(v.trim()); }
function showFieldErr(inputId, errId, msg) { const input = document.getElementById(inputId); if(input) { input.classList.add('err'); input.classList.remove('ok'); } const errEl = document.getElementById(errId); if (errEl) { if (msg) errEl.textContent = msg; errEl.classList.add('show'); } }
function clearFieldErr(input, errId) { if(input) input.classList.remove('err'); const errEl = document.getElementById(errId); if(errEl) errEl.classList.remove('show'); }
function markOk(inputId) { const input = document.getElementById(inputId); if(input) { input.classList.remove('err'); input.classList.add('ok'); } }

const STRENGTH_COLORS = ['#c0392b', '#e67e22', '#f1c40f', '#27ae60'];
const STRENGTH_LABELS = ['Weak', 'Fair', 'Good', 'Strong'];
function checkStrength(input) {
  clearFieldErr(input, 'signupPwErr');
  const pw = input.value; let score = 0;
  if (pw.length >= 6) score++; if (pw.length >= 10) score++; if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++; if (/\d/.test(pw) && /[^a-zA-Z0-9]/.test(pw)) score++;
  const color = STRENGTH_COLORS[Math.min(score - 1, 3)];
  [1, 2, 3, 4].forEach(i => { const bar = document.getElementById('bar' + i); if(bar) bar.style.background = i <= score ? color : 'var(--border)'; });
  const pwLabel = document.getElementById('pwLabel'); if(pwLabel) pwLabel.textContent = pw.length ? (STRENGTH_LABELS[Math.min(score - 1, 3)] || 'Weak') : '';
}

function setLoading(btnId, on) { const btn = document.getElementById(btnId); if(btn) { btn.disabled = on; btn.classList.toggle('loading', on); } }

/* ══════════════════════════════════════════════
   AUTH ACTIONS
   ══════════════════════════════════════════════ */
function handleSignup() {
  const nameEl = document.getElementById('signupName'), emailEl = document.getElementById('signupEmail'), pwEl = document.getElementById('signupPw'), mobileEl = document.getElementById('signupMobile');
  if(!nameEl || !emailEl || !pwEl || !mobileEl) return;
  const name = nameEl.value.trim(), email = emailEl.value.trim(), pw = pwEl.value, mobile = mobileEl.value.trim();
  let valid = true;
  if (name.length < 2) { showFieldErr('signupName', 'signupNameErr'); valid = false; } else markOk('signupName');
  if (!isEmail(email)) { showFieldErr('signupEmail', 'signupEmailErr'); valid = false; } else markOk('signupEmail');
  if (pw.length < 6) { showFieldErr('signupPw', 'signupPwErr'); valid = false; } else markOk('signupPw');
  if (!isPhone(mobile)) { showFieldErr('signupMobile', 'signupMobileErr'); valid = false; } else markOk('signupMobile');
  if (!valid) return;
  if (findUser(email)) { showFieldErr('signupEmail', 'signupEmailErr', 'This email is already registered.'); showToast('Email already registered. Try logging in.', 'error'); return; }

  setLoading('signupBtn', true);
  setTimeout(() => {
    const users = getUsers(); users.push({ name, email, pw, mobile }); saveUsers(users);
    setLoading('signupBtn', false);
    document.getElementById('signupFields').style.display = 'none';
    document.getElementById('signupUserName').textContent = name.split(' ')[0];
    document.getElementById('signupSuccess').classList.add('show');
    showToast('Account created successfully! 🎉', 'success');
  }, 1400);
}

function goToLogin() { resetSignup(); switchTab('login'); }

function handleLogin() {
  const emailEl = document.getElementById('loginEmail'), pwEl = document.getElementById('loginPw');
  if(!emailEl || !pwEl) return;
  const email = emailEl.value.trim(), pw = pwEl.value;
  let valid = true;
  if (!isEmail(email)) { showFieldErr('loginEmail', 'loginEmailErr'); valid = false; } else markOk('loginEmail');
  if (!pw) { showFieldErr('loginPw', 'loginPwErr', 'Please enter your password.'); valid = false; }
  if (!valid) return;

  setLoading('loginBtn', true);
  setTimeout(() => {
    setLoading('loginBtn', false);
    const user = findUser(email);
    if (!user || user.pw !== pw) { showFieldErr('loginPw', 'loginPwErr', 'Incorrect credentials. Please try again.'); showToast('Incorrect credentials.', 'error'); return; }

    document.getElementById('loginFields').style.display = 'none';
    document.getElementById('loginUserName').textContent = user.name.split(' ')[0];
    document.getElementById('loginSuccess').classList.add('show');
    showToast('Welcome back, ' + user.name.split(' ')[0] + '! 👋', 'success');
    
    // Redirect to Dashboard
    setTimeout(() => { window.location.assign('dashboard.html'); }, 1000);
  }, 1400);
}

// Fixed Logout function to properly redirect
function logout() {
  window.location.assign('index..html');
}

function openForgot(e) { e.preventDefault(); document.getElementById('forgotEmail').value = document.getElementById('loginEmail').value; document.getElementById('forgotOverlay').classList.add('show'); }
function closeForgot() { document.getElementById('forgotOverlay').classList.remove('show'); const fe = document.getElementById('forgotEmail'); if(fe) fe.classList.remove('err', 'ok'); const err = document.getElementById('forgotErr'); if(err) err.classList.remove('show'); }
function handleForgot() {
  const emailEl = document.getElementById('forgotEmail'); if(!emailEl) return;
  const email = emailEl.value.trim();
  if (!isEmail(email)) { emailEl.classList.add('err'); document.getElementById('forgotErr').classList.add('show'); return; }
  setLoading('forgotBtn', true);
  setTimeout(() => { setLoading('forgotBtn', false); closeForgot(); showToast('If that email exists, a reset link was sent. ✉️', 'success'); }, 1400);
}

document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (document.getElementById('forgotOverlay')?.classList.contains('show')) { handleForgot(); return; }
  const active = document.querySelector('.form-panel.active'); if (!active) return;
  if (active.id === 'loginForm' && document.getElementById('loginFields').style.display !== 'none') handleLogin();
  if (active.id === 'signupForm' && document.getElementById('signupFields').style.display !== 'none') handleSignup();
});

/* ══════════════════════════════════════════════
   DASHBOARD / MEASUREMENT LOGIC
   ══════════════════════════════════════════════ */
let dashState = { type: 'Length', action: 'Conversion' };

const UNIT_RATES = {
  Length: { Meter: 1, Kilometer: 1000, Centimeter: 0.01, Millimeter: 0.001 },
  Weight: { Kilogram: 1, Gram: 0.001, Tonne: 1000 },
  Temperature: { Celsius: 'C', Fahrenheit: 'F', Kelvin: 'K' }, // Custom handling below
  Volume: { Liters: 1, Milliliters: 0.001, Gallons: 3.78541 }
};

// Converts ANY unit to its Base Unit (e.g. anything to Meter, Celsius, etc)
function toBase(val, unit, type) {
  if (type === 'Temperature') {
    if (unit === 'Celsius') return val;
    if (unit === 'Fahrenheit') return (val - 32) * 5 / 9;
    if (unit === 'Kelvin') return val - 273.15;
  }
  return val * UNIT_RATES[type][unit];
}

// Converts from Base Unit to target Unit
function fromBase(val, unit, type) {
  if (type === 'Temperature') {
    if (unit === 'Celsius') return val;
    if (unit === 'Fahrenheit') return (val * 9 / 5) + 32;
    if (unit === 'Kelvin') return val + 273.15;
  }
  return val / UNIT_RATES[type][unit];
}

function initDashboard() {
  if (!document.getElementById('workspace')) return; 
  renderWorkspace();
}

function selectType(type, element) {
  document.querySelectorAll('.type-card').forEach(el => el.classList.remove('active'));
  element.classList.add('active');
  dashState.type = type;
  renderWorkspace();
}

function selectAction(action, element) {
  document.querySelectorAll('.action-btn').forEach(el => el.classList.remove('active'));
  element.classList.add('active');
  dashState.action = action;
  renderWorkspace();
}

function hideResult() {
  const rb = document.getElementById('resultBox');
  if(rb) rb.classList.remove('show');
}

function renderWorkspace() {
  const workspace = document.getElementById('workspace');
  if(!workspace) return;
  
  const units = Object.keys(UNIT_RATES[dashState.type] || {});
  let optionsHtml = '';
  units.forEach(u => optionsHtml += `<option value="${u}">${u}</option>`);

  // Clear workspace
  workspace.innerHTML = '';

  if (dashState.action === 'Conversion') {
    workspace.innerHTML = `
      <div class="io-grid">
        <div class="io-box">
          <div class="io-label">FROM</div>
          <div class="io-input-group">
            <input type="number" id="valFrom" class="io-input" value="1" oninput="hideResult()">
            <select id="unitFrom" class="io-select" onchange="hideResult()">${optionsHtml}</select>
          </div>
        </div>
        <div class="io-box">
          <div class="io-label">TO UNIT</div>
          <div class="io-input-group">
            <select id="unitTo" class="io-select" onchange="hideResult()">${optionsHtml}</select>
          </div>
        </div>
      </div>
      <div class="action-row">
        <button class="calc-btn" onclick="runConversion()">Convert</button>
      </div>
      <div class="result-box" id="resultBox">
        <div class="result-header">Converted Value</div>
        <div class="result-content" id="resultValue">--</div>
        <div class="result-sub" id="resultUnit">--</div>
      </div>
    `;
    const unitToSelect = document.getElementById('unitTo');
    if(units.length > 1 && unitToSelect) unitToSelect.selectedIndex = 1;
    
  } else if (dashState.action === 'Comparison') {
    workspace.innerHTML = `
      <div class="io-grid">
        <div class="io-box">
          <div class="io-label">VALUE 1</div>
          <div class="io-input-group">
            <input type="number" id="val1" class="io-input" value="1" oninput="hideResult()">
            <select id="unit1" class="io-select" onchange="hideResult()">${optionsHtml}</select>
          </div>
        </div>
        <div class="io-box">
          <div class="io-label">VALUE 2</div>
          <div class="io-input-group">
            <input type="number" id="val2" class="io-input" value="1" oninput="hideResult()">
            <select id="unit2" class="io-select" onchange="hideResult()">${optionsHtml}</select>
          </div>
        </div>
      </div>
      <div class="action-row">
        <button class="calc-btn" onclick="runComparison()">Compare</button>
      </div>
      <div class="result-box" id="resultBox">
        <div class="result-header">Comparison Result</div>
        <div class="result-content" id="resultValue" style="font-size: 28px;">--</div>
      </div>
    `;
    const unit2Select = document.getElementById('unit2');
    if(units.length > 1 && unit2Select) unit2Select.selectedIndex = 1;

  } else if (dashState.action === 'Arithmetic') {
    workspace.innerHTML = `
      <div class="io-grid">
        <div class="io-box">
          <div class="io-label">VALUE 1</div>
          <div class="io-input-group">
            <input type="number" id="val1" class="io-input" value="1" oninput="hideResult()">
            <select id="unit1" class="io-select" onchange="hideResult()">${optionsHtml}</select>
          </div>
        </div>
        <div class="math-operator">
          <select id="mathOp" class="math-select" onchange="hideResult()">
            <option value="+">+</option>
            <option value="-">-</option>
            <option value="*">×</option>
            <option value="/">÷</option>
          </select>
        </div>
        <div class="io-box">
          <div class="io-label">VALUE 2</div>
          <div class="io-input-group">
            <input type="number" id="val2" class="io-input" value="1" oninput="hideResult()">
            <select id="unit2" class="io-select" onchange="hideResult()">${optionsHtml}</select>
          </div>
        </div>
      </div>
      <div class="io-grid" style="margin-top: 20px;">
        <div class="io-box" style="flex: unset; width: 100%;">
          <div class="io-label">TARGET OUTPUT UNIT</div>
          <select id="unitResult" class="io-select" onchange="hideResult()">${optionsHtml}</select>
        </div>
      </div>
      <div class="action-row">
        <button class="calc-btn" onclick="runArithmetic()">Calculate</button>
      </div>
      <div class="result-box" id="resultBox">
        <div class="result-header">Calculated Result</div>
        <div class="result-content" id="resultValue">--</div>
        <div class="result-sub" id="resultUnit">--</div>
      </div>
    `;
  }
}

function showResultBox(val, subText) {
  document.getElementById('resultValue').innerHTML = val;
  const subEl = document.getElementById('resultUnit');
  if(subEl) subEl.innerHTML = subText || '';
  document.getElementById('resultBox').classList.add('show');
}

function runConversion() {
  const valFrom = parseFloat(document.getElementById('valFrom').value) || 0;
  const unitFrom = document.getElementById('unitFrom').value;
  const unitTo = document.getElementById('unitTo').value;

  // Convert to Base, then to Target
  const baseVal = toBase(valFrom, unitFrom, dashState.type);
  const finalVal = fromBase(baseVal, unitTo, dashState.type);

  showResultBox(parseFloat(finalVal.toFixed(4)), unitTo);
}

function runComparison() {
  const val1 = parseFloat(document.getElementById('val1').value) || 0;
  const val2 = parseFloat(document.getElementById('val2').value) || 0;
  const unit1 = document.getElementById('unit1').value;
  const unit2 = document.getElementById('unit2').value;

  // Convert both to base units to safely compare
  const base1 = toBase(val1, unit1, dashState.type);
  const base2 = toBase(val2, unit2, dashState.type);

  // Allow tiny floating point differences
  const diff = base1 - base2;
  const epsilon = 0.000001; 
  
  let stringResult = "";
  if (Math.abs(diff) < epsilon) {
    stringResult = `<span style="color:#2ecc71;">${val1} ${unit1} is <b>Equal To</b> ${val2} ${unit2}</span>`;
  } else if (diff > 0) {
    stringResult = `${val1} ${unit1} is <br/><b>Greater Than</b><br/> ${val2} ${unit2}`;
  } else {
    stringResult = `${val1} ${unit1} is <br/><b>Less Than</b><br/> ${val2} ${unit2}`;
  }

  showResultBox(stringResult, null);
}

function runArithmetic() {
  const val1 = parseFloat(document.getElementById('val1').value) || 0;
  const val2 = parseFloat(document.getElementById('val2').value) || 0;
  const unit1 = document.getElementById('unit1').value;
  const unit2 = document.getElementById('unit2').value;
  const op = document.getElementById('mathOp').value;
  const unitResult = document.getElementById('unitResult').value;

  // Convert to base units for calculation
  const base1 = toBase(val1, unit1, dashState.type);
  const base2 = toBase(val2, unit2, dashState.type);

  let baseResult = 0;
  switch (op) {
    case '+': baseResult = base1 + base2; break;
    case '-': baseResult = base1 - base2; break;
    case '*': baseResult = base1 * base2; break;
    case '/': baseResult = base2 !== 0 ? (base1 / base2) : 0; break; 
  }

  // Handle Division by zero gracefully
  if (op === '/' && base2 === 0) {
    showResultBox("Cannot divide by zero", "");
    return;
  }

  // Convert back from base to the selected target unit
  const finalVal = fromBase(baseResult, unitResult, dashState.type);
  showResultBox(parseFloat(finalVal.toFixed(4)), unitResult);
}