const $ = id => document.getElementById(id);

window.addEventListener('DOMContentLoaded', () => {

  showLogin();

  const session = sessionStorage.getItem('auth_session');
  if (session) {
    const userKey = session;
    const user = JSON.parse(localStorage.getItem(userKey));
    if (user) {
      openFinalPage(user);
    }
  }
});


function showLogin(){

  document.querySelectorAll('#formTabs .nav-link').forEach(el=>el.classList.remove('active'));
  $('tab-login').classList.add('active');


  $('loginForm').style.display = 'block';
  $('registerForm').style.display = 'none';
  $('registerForm').classList.add('d-none-fade');

  const storedEmail = $('loginEmail').value || '';
  const rightSub = storedEmail ? 'Ready to sign in — ' + storedEmail : 'Welcome! Please login or create your account to get started.';
  $('rightSub').textContent = rightSub;
}

function showRegister(){
  document.querySelectorAll('#formTabs .nav-link').forEach(el=>el.classList.remove('active'));
  $('tab-register').classList.add('active');

  $('loginForm').style.display = 'none';
  $('registerForm').style.display = 'block';
  $('registerForm').classList.remove('d-none-fade');

  $('rightSub').textContent = 'Join us — create your account in seconds.';
}

function togglePassword(fieldId, btn){
  const input = $(fieldId);
  if (!input) return;
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = 'Hide';
  } else {
    input.type = 'password';
    btn.textContent = 'Show';
  }
}

function registerUser(){
  const name = $('regName').value.trim();
  const email = $('regEmail').value.trim().toLowerCase();
  const pass = $('regPassword').value;
  const confirm = $('regConfirm').value;

  if (!name || !email || !pass || !confirm) {
    return showTopPopup('All fields are required!', 'danger');
  }
  if (!email.includes('@') || email.length < 5) {
    return showTopPopup('Invalid email format!', 'danger');
  }
  if (pass.length < 6) {
    return showTopPopup('Password must be at least 6 characters!', 'danger');
  }
  if (pass !== confirm) {
    return showTopPopup('Passwords do not match!', 'danger');
  }

  const key = 'auth_user_' + email;
  if (localStorage.getItem(key)) {
    return showTopPopup('An account with this email already exists.', 'danger');
  }

  const userObj = {
    name: name,
    email: email,
    password: pass,
    createdAt: new Date().toISOString()
  };

  localStorage.setItem(key, JSON.stringify(userObj));

  $('loginEmail').value = email;
  showLogin();
  updateRightPanel(name);

  showTopPopup('Registration successful — please login.', 'success');

  $('regName').value = '';
  $('regEmail').value = '';
  $('regPassword').value = '';
  $('regConfirm').value = '';
}


function loginUser(){
  const email = $('loginEmail').value.trim().toLowerCase();
  const pass = $('loginPassword').value;

  if (!email || !pass) {
    return showTopPopup('Enter email and password.', 'danger');
  }

  const key = 'auth_user_' + email;
  const userStr = localStorage.getItem(key);
  if (!userStr) {
    return showTopPopup('No account found for that email.', 'danger');
  }
  const user = JSON.parse(userStr);
  if (user.password !== pass) {
    return showTopPopup('Incorrect password.', 'danger');
  }


  sessionStorage.setItem('auth_session', key);

  showTopPopup('Login successful!', 'success');
  updateRightPanel(user.name);


  setTimeout(()=>openFinalPage(user), 400);
}


function updateRightPanel(name){
  if (!name) {
    $('brandLogo').textContent = 'Y';
    $('rightName').textContent = 'Your Website';
    $('rightSub').textContent = 'Welcome! Please login or create your account to get started.';
    $('userChip').style.display = 'none';
    return;
  }
  const initial = name.trim().charAt(0).toUpperCase();
  $('brandLogo').textContent = initial;
  $('rightName').textContent = name;
  $('rightSub').textContent = 'Thanks for joining — welcome back!';
  $('userChip').style.display = 'flex';
  $('chipAvatar').textContent = initial;
  $('chipName').textContent = name;
}


function openFinalPage(user){

  document.querySelector('.auth-wrap').style.display = 'none';
  $('finalPage').style.display = 'block';

  const initial = user.name.trim().charAt(0).toUpperCase();
  $('finalLogo').textContent = initial;
  $('finalGreeting').textContent = 'Welcome, ' + user.name + '!';
  $('finalSub').textContent = 'You are logged in.';
}


function logout(){
  sessionStorage.removeItem('auth_session');
 
  $('finalPage').style.display = 'none';
  document.querySelector('.auth-wrap').style.display = 'flex';
  updateRightPanel(null);
  
  $('loginPassword').value = '';
  $('loginEmail').value = '';
  showLogin();
  showTopPopup('Logged out.', 'info');
}


function showTopPopup(message, type='info'){

  const existing = document.querySelector('.top-popup');
  if (existing) existing.remove();

  const el = document.createElement('div');
  el.className = 'top-popup ' + type;
  el.textContent = message;
  document.body.appendChild(el);


  requestAnimationFrame(()=> {
    el.classList.add('show');
  });

 
  setTimeout(()=> {
    el.classList.remove('show');
    setTimeout(()=> el.remove(), 350);
  }, 2200);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {

    if (document.getElementById('registerForm').style.display === 'block') {
      const active = document.activeElement;
      if (active && ['regName','regEmail','regPassword','regConfirm'].includes(active.id)) {
        registerUser();
        return;
      }
    } else {
      loginUser();
    }
  }
});
