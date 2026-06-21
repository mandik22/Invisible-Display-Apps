let cameraStream = null;
let faceRegistered = false;
let isInvisible = false;
let biometryState = { face: true, finger: true, iris: true, voice: true };
let aiState = { gaze: true, shield: true, intruder: true, dimming: false };

(function initParticles() {
  const container = document.getElementById('particles');
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.top = Math.random() * 100 + '%';
    p.style.animationDelay = Math.random() * 3 + 's';
    p.style.animationDuration = (2 + Math.random() * 3) + 's';
    p.style.width = p.style.height = (1 + Math.random() * 3) + 'px';
    container.appendChild(p);
  }
})();

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showRegister() {
  showScreen('registerScreen');
}

async function startCamera() {
  const video = document.getElementById('cameraFeed');
  const placeholder = document.getElementById('cameraPlaceholder');
  const btn = document.getElementById('startCameraBtn');
  const regBtn = document.getElementById('registerFaceBtn');
  const statusText = document.getElementById('regStatusText');

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
    });
    video.srcObject = cameraStream;
    video.style.display = 'block';
    placeholder.style.display = 'none';
    btn.textContent = 'Camera Active';
    btn.disabled = true;
    btn.style.background = 'rgba(6, 214, 160, 0.2)';
    btn.style.color = 'var(--accent3)';
    btn.style.border = '1px solid var(--accent3)';
    regBtn.disabled = false;
    statusText.textContent = 'Face detected  Tap "Register Face"';
    statusText.className = 'status-text active';
    document.getElementById('faceFrame').classList.add('capturing');

    const dots = document.querySelectorAll('.step-dot');
    dots[0].classList.add('done');
    dots[0].classList.remove('active');
    dots[1].classList.add('active');

    showToast('', 'Camera activated successfully');
  } catch (e) {
    statusText.textContent = 'Camera access denied. Please allow camera permissions.';
    statusText.className = 'status-text error';
    document.getElementById('faceFrame').classList.add('error');
    showToast('', 'Camera access required for face registration');
  }
}

function registerFace() {
  const btn = document.getElementById('registerFaceBtn');
  const statusText = document.getElementById('regStatusText');

  btn.disabled = true;
  btn.textContent = 'Scanning...';
  statusText.textContent = 'Scanning facial features...';
  statusText.className = 'status-text active';

  let progress = 0;
  const interval = setInterval(() => {
    progress += 20;
    if (progress <= 80) {
      statusText.textContent = `Scanning facial features... ${progress}%`;
    }
    if (progress >= 100) {
      clearInterval(interval);
      faceRegistered = true;
      btn.textContent = ' Registered';
      btn.style.background = 'rgba(6, 214, 160, 0.2)';
      btn.style.color = 'var(--accent3)';
      btn.style.border = '1px solid var(--accent3)';

      const dots = document.querySelectorAll('.step-dot');
      dots[1].classList.add('done');
      dots[1].classList.remove('active');
      dots[2].classList.add('active');

      document.getElementById('regBefore').style.display = 'none';
      document.getElementById('regAfter').classList.add('show');

      if (cameraStream) {
        cameraStream.getTracks().forEach(t => t.stop());
        cameraStream = null;
      }

      showToast('', 'Face registered successfully!');
    }
  }, 300);
}

function enterDashboard() {
  showScreen('dashboardScreen');
  showToast('', 'Welcome back, Owner');
}

function toggleInvisible(on) {
  isInvisible = on;
  const overlay = document.getElementById('invisibleOverlay');

  if (on) {
    overlay.classList.add('active');
    showToast('', 'Invisible Display activated');
  } else {
    overlay.classList.remove('active');
    showToast('', 'Invisible Display deactivated');
  }
}

function toggleBiometric(type, on) {
  biometryState[type] = on;
  const statusMap = { face: 'bioFaceStatus', finger: 'bioFingerStatus', iris: 'bioIrisStatus', voice: 'bioVoiceStatus' };
  const cardMap = { face: 'bioFace', finger: 'bioFinger', iris: 'bioIris', voice: 'bioVoice' };

  const statusEl = document.getElementById(statusMap[type]);
  const cardEl = document.getElementById(cardMap[type]);

  if (on) {
    statusEl.textContent = type === 'face' ? 'Registered' : 'Enabled';
    statusEl.style.color = 'var(--accent3)';
    cardEl.classList.add('active');
  } else {
    statusEl.textContent = 'Disabled';
    statusEl.style.color = 'var(--danger)';
    cardEl.classList.remove('active');
  }

  const names = { face: 'Face ID', finger: 'Fingerprint', iris: 'Iris Scanner', voice: 'Voice ID' };
  showToast(on ? '' : '', `${names[type]} ${on ? 'enabled' : 'disabled'}`);
}

function toggleAI(type, on) {
  aiState[type] = on;
  const names = { gaze: 'AI Gaze Detection', shield: 'AI Privacy Shield', intruder: 'AI Intruder Alert', dimming: 'AI Smart Dimming' };

  const cards = document.querySelectorAll('.ai-card');
  cards.forEach(card => {
    const h4 = card.querySelector('h4');
    if (h4 && h4.textContent === names[type]) {
      if (on) card.classList.add('active');
      else card.classList.remove('active');
    }
  });

  showToast('', `${names[type]} ${on ? 'activated' : 'deactivated'}`);
}

function resetApp() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }
  faceRegistered = false;
  isInvisible = false;
  document.getElementById('invisibleOverlay').classList.remove('active');
  document.getElementById('invisibleToggle').checked = false;

  document.getElementById('regBefore').style.display = 'block';
  document.getElementById('regAfter').classList.remove('show');
  document.getElementById('startCameraBtn').textContent = 'Enable Camera';
  document.getElementById('startCameraBtn').disabled = false;
  document.getElementById('startCameraBtn').style = '';
  document.getElementById('registerFaceBtn').disabled = true;
  document.getElementById('registerFaceBtn').textContent = 'Register Face';
  document.getElementById('registerFaceBtn').style = '';
  document.getElementById('cameraFeed').style.display = 'none';
  document.getElementById('cameraPlaceholder').style.display = 'flex';
  document.getElementById('regStatusText').textContent = 'Position your face in the frame';
  document.getElementById('regStatusText').className = 'status-text';
  document.getElementById('faceFrame').classList.remove('capturing', 'error');

  const dots = document.querySelectorAll('.step-dot');
  dots.forEach(d => { d.className = 'step-dot'; });
  dots[0].classList.add('active');

  showToast('', 'Reset complete');
  showRegister();
}

function showToast(icon, message) {
  const toast = document.getElementById('toast');
  const iconEl = document.getElementById('toastIcon');
  const msgEl = document.getElementById('toastMessage');
  iconEl.textContent = icon || '';
  msgEl.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), 2500);
}

document.addEventListener('keydown', e => {
  if (e.key === 'PrintScreen') {
    showToast('', 'Screenshot blocked by security policy');
    e.preventDefault();
  }
});

document.addEventListener('contextmenu', e => e.preventDefault());
