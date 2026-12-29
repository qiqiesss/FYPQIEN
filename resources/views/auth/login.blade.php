<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>Klinik Pergigian Sofea Taman Tas — Login</title>
  <!-- CDN Preconnect -->
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />
  <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin />
  <link rel="dns-prefetch" href="https://cdn.jsdelivr.net" />
  <link rel="dns-prefetch" href="https://cdnjs.cloudflare.com" />

  <!-- Bootstrap 5 CSS -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet" />
  <!-- Font Awesome Icons -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
  <link rel="stylesheet" href="{{ asset('assets/css/styles.css') }}" />
  <link rel="stylesheet" href="{{ asset('assets/css/index.css?v=6') }}" />
  <meta name="front-desk-url" content="{{ route('admin.front-desk') }}">
  <meta name="dentist-home-url" content="{{ route('dentist.home') }}">
</head>

<body class="auth">

  <!-- NestJS-Style Dark Blue Animated Gradient Background with Cursor Reactivity -->
  <div class="gradient-bg-container" aria-hidden="true" id="gradientCanvas">
    <div class="cursor-spotlight" id="cursorSpotlight"></div>
    <div class="gradient-orb orb-1" id="orb1"></div>
    <div class="gradient-orb orb-2" id="orb2"></div>
    <div class="gradient-orb orb-3" id="orb3"></div>
    <div class="gradient-orb orb-4" id="orb4"></div>
    <div class="gradient-noise"></div>
    <div class="gradient-vignette"></div>
  </div>

  <div class="login-container">
    <div class="login-card">
      <div class="brand-header text-center">
        <div class="brand-emblem-badge" title="Klinik Pergigian Sofea">
          <svg class="brand-tooth-svg" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true">
            <path
              d="M20 10C12 10 8 16 8 26C8 38 16 52 24 58C27 60 30 58 31 53C32 48 32 40 32 40C32 40 32 48 33 53C34 58 37 60 40 58C48 52 56 38 56 26C56 16 52 10 44 10C38 10 35 14 32 17C29 14 26 10 20 10Z"
              stroke="url(#toothGrad)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"
              fill="url(#toothFill)" />
            <path d="M22 17C26 18 30 22 32 26" stroke="url(#toothGrad)" stroke-width="2.5" stroke-linecap="round" />
            <circle cx="43" cy="21" r="3.5" fill="#38bdf8" filter="drop-shadow(0 0 6px #38bdf8)" />
            <defs>
              <linearGradient id="toothGrad" x1="8" y1="10" x2="56" y2="58" gradientUnits="userSpaceOnUse">
                <stop stop-color="#38bdf8" />
                <stop offset="0.5" stop-color="#60a5fa" />
                <stop offset="1" stop-color="#2563eb" />
              </linearGradient>
              <linearGradient id="toothFill" x1="8" y1="10" x2="56" y2="58" gradientUnits="userSpaceOnUse">
                <stop stop-color="#38bdf8" stop-opacity="0.18" />
                <stop offset="1" stop-color="#2563eb" stop-opacity="0.05" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <h4 class="brand-title">Klinik Pergigian <span class="brand-highlight">Sofea</span></h4>
        <div class="brand-location-badge">
          <i class="fa-solid fa-location-dot"></i> 35th Branch • Taman Tas, Kuantan
        </div>
        <p class="subtitle">Scheduling &amp; Patient Portal</p>
      </div>

      <form id="loginForm">
        @csrf
        <!-- Role Selection -->
        <div class="role-toggle" id="roleGroup">
          <button type="button" class="role-btn active" data-role="admin">
            <i class="fa-solid fa-clipboard-user"></i> Admin
          </button>
          <button type="button" class="role-btn" data-role="dentist">
            <i class="fa-solid fa-user-doctor"></i> Dentist
          </button>
        </div>

        <div class="mb-3">
          <label class="form-label" for="usernameInput">Username</label>
          <div class="input-group">
            <span class="input-group-text"><i class="fa-solid fa-user"></i></span>
            <input type="text" class="form-control" id="usernameInput" placeholder="Enter username" autocomplete="username">
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label" for="passwordInput">Password</label>
          <div class="input-group">
            <span class="input-group-text"><i class="fa-solid fa-lock"></i></span>
            <input type="password" class="form-control" id="passwordInput" placeholder="Enter password" autocomplete="current-password">
          </div>
        </div>

        <div id="loginError" class="alert alert-danger py-1.5 px-3 small mb-3 d-none" role="alert"></div>

        <button type="submit" class="btn btn-login" style="background: linear-gradient(135deg, #2563eb, #1d4ed8) !important; color: #ffffff !important; font-weight: 800 !important; font-size: 1.05rem !important; border: 2px solid #60a5fa !important; box-shadow: 0 6px 24px rgba(37, 99, 235, 0.65) !important;">
          Sign In <i class="fa-solid fa-arrow-right ms-1"></i>
        </button>
      </form>

      <div class="footer-note mt-3">
        <span class="badge bg-light text-dark border me-1">KPSTT</span> Internal Portal
      </div>
    </div>
  </div>

  <!-- Scripts -->
  <script src="{{ asset('assets/js/app.js?v=7') }}"></script>
  <script src="{{ asset('assets/js/index.js?v=7') }}"></script>

</body>

</html>
