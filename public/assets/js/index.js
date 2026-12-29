document.addEventListener('DOMContentLoaded', function () {
  let selectedRole = sessionStorage.getItem('selectedRole') || 'admin';

  const roleBtns = document.querySelectorAll('.role-btn');
  const usernameInput = document.getElementById('usernameInput');
  const passwordInput = document.getElementById('passwordInput');
  const loginError = document.getElementById('loginError');

  function applyRoleUI(role) {
    selectedRole = role;
    sessionStorage.setItem('selectedRole', role);

    roleBtns.forEach(b => {
      if (b.getAttribute('data-role') === role) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });

    usernameInput.classList.remove('is-invalid');
    passwordInput.classList.remove('is-invalid');
    if (loginError) loginError.classList.add('d-none');
  }

  // Set initial role state
  applyRoleUI(selectedRole);

  roleBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      const role = this.getAttribute('data-role');
      applyRoleUI(role);
    });
  });

  // Form submission logic with strict credential validation
  const loginForm = document.getElementById('loginForm');
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const username = usernameInput.value.trim().toLowerCase();
    const password = passwordInput.value.trim();

    usernameInput.classList.remove('is-invalid');
    passwordInput.classList.remove('is-invalid');
    if (loginError) loginError.classList.add('d-none');

    if (!username || !password) {
      if (!username) usernameInput.classList.add('is-invalid');
      if (!password) passwordInput.classList.add('is-invalid');
      if (loginError) {
        loginError.textContent = 'Username and password are required.';
        loginError.classList.remove('d-none');
      }
      return;
    }

    // Pause heavy background 60fps LERP loop during submission & transition
    isSubmitting = true;

    const submitBtn = loginForm.querySelector('button[type="submit"]');
    const origBtnHtml = submitBtn ? submitBtn.innerHTML : 'Sign In';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Signing In...';
    }

    // Base URL resolution
    var origin = window.location.origin;
    var path = window.location.pathname;
    var isLocalhost = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    var baseUrl = origin + (path.match(/^.*?\/public(?=\/|$)/) || [''])[0];

    var csrfToken = '';
    var tokenInput = loginForm.querySelector('input[name="_token"]');
    var csrfMeta = document.querySelector('meta[name="csrf-token"]');
    if (tokenInput && tokenInput.value) csrfToken = tokenInput.value;
    else if (csrfMeta && csrfMeta.content) csrfToken = csrfMeta.content;

    fetch(baseUrl + '/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-TOKEN': csrfToken
      },
      body: JSON.stringify({
        username: username,
        password: password,
        role: selectedRole
      })
    })
    .then(async function(res) {
      const contentType = res.headers.get('content-type') || '';
      let data = null;
      if (contentType.includes('application/json')) {
        data = await res.json();
      } else {
        if (res.ok) {
          window.location.replace(baseUrl + (selectedRole === 'dentist' ? '/home-dentist' : '/front-desk'));
          return;
        }
        throw new Error('Authentication response error (' + res.status + '). Please try again.');
      }

      if (!res.ok) {
        throw data;
      }
      return data;
    })
    .then(function(data) {
      if (data && data.success) {
        if (window.Clinic && window.Clinic.app && window.Clinic.app.setRole) {
          window.Clinic.app.setRole(data.role);
        }
        // Rapid transition: replace eliminates history stack churn and accelerates dashboard mount
        window.location.replace(data.redirect_url);
      }
    })
    .catch(function(err) {
      isSubmitting = false;
      requestAnimationFrame(renderCursorReactivity);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origBtnHtml;
      }
      var msg = (err && err.message) ? err.message : 'Invalid credentials. Please try again.';
      showError(msg);
    });
  });

  function showError(msg) {
    if (loginError) {
      loginError.textContent = msg;
      loginError.classList.remove('d-none');
    }
  }

  // ------------------------------------------------------------
  // Interactive Cursor-Reactive Background & Card Spotlight
  // ------------------------------------------------------------
  const spotlight = document.getElementById('cursorSpotlight');
  const orb1 = document.getElementById('orb1');
  const orb2 = document.getElementById('orb2');
  const orb3 = document.getElementById('orb3');
  const loginCard = document.querySelector('.login-card');

  let isSubmitting = false;
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let currentX = mouseX;
  let currentY = mouseY;
  let isMouseActive = false;

  window.addEventListener('pointermove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!isMouseActive && spotlight) {
      isMouseActive = true;
      spotlight.style.opacity = '1';
    }

    // Dynamic specular sheen tracking on the card border
    if (loginCard) {
      const rect = loginCard.getBoundingClientRect();
      const cardX = e.clientX - rect.left;
      const cardY = e.clientY - rect.top;
      loginCard.style.setProperty('--mouse-x', `${cardX}px`);
      loginCard.style.setProperty('--mouse-y', `${cardY}px`);
    }
  });

  window.addEventListener('mouseleave', function () {
    if (spotlight) {
      spotlight.style.opacity = '0';
      isMouseActive = false;
    }
  });

  // Smooth liquid 60fps LERP animation loop
  function renderCursorReactivity() {
    currentX += (mouseX - currentX) * 0.08;
    currentY += (mouseY - currentY) * 0.08;

    if (spotlight) {
      spotlight.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
    }

    // Subtle 3D parallax on background orbs based on cursor position
    const normX = (currentX / window.innerWidth) - 0.5;
    const normY = (currentY / window.innerHeight) - 0.5;

    if (orb1) {
      orb1.style.setProperty('--parallax-x', `${normX * 60}px`);
      orb1.style.setProperty('--parallax-y', `${normY * 60}px`);
    }
    if (orb2) {
      orb2.style.setProperty('--parallax-x', `${-normX * 75}px`);
      orb2.style.setProperty('--parallax-y', `${-normY * 55}px`);
    }
    if (orb3) {
      orb3.style.setProperty('--parallax-x', `${normX * 45}px`);
      orb3.style.setProperty('--parallax-y', `${-normY * 40}px`);
    }

    if (!isSubmitting) {
      requestAnimationFrame(renderCursorReactivity);
    }
  }
  requestAnimationFrame(renderCursorReactivity);
});
