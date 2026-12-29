<!DOCTYPE html>
<html lang="en">

<head>
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Klinik Pergigian Sofea Taman Tas - Dentist Profile</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" />
  <link rel="stylesheet" href="{{ asset('assets/css/dentist.css') }}">
  <link rel="stylesheet" href="{{ asset('assets/css/dentist-profile.css?v=4') }}">
</head>

<body class="h-screen flex overflow-hidden text-slate-800 bg-[#e5e9f0] p-6">

  <!-- App Container Wrapper -->
  <div class="flex flex-1 overflow-hidden bg-white rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.05)] w-full">

    <!-- Sidebar -->
    <aside id="sidebar"
      class="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 z-10 transition-all duration-300 ease-in-out px-4 py-6"
      style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
      <div class="flex items-center p-2 border border-slate-200 rounded-lg mb-8 bg-white">
        <div class="w-8 h-8 rounded-md overflow-hidden shrink-0 mr-3 bg-transparent flex items-center justify-center">
          <img src="{{ asset('assets/images/icon.jpg') }}" alt="Logo" class="w-full h-full object-cover rounded-lg">
        </div>
        <div>
          <div class="font-bold text-slate-900 text-[0.9rem]">Klinik Sofea.</div>
          <div
            class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide bg-slate-100 text-slate-500 border border-slate-200 mt-1">
            <span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span> Dentist
          </div>
        </div>
      </div>

      <div class="text-[0.7rem] font-bold text-slate-400 uppercase tracking-[0.05em] mb-3 pl-2">My Pages</div>

      <a href="{{ url('/home-dentist') }}"
        class="flex items-center gap-3 px-3 py-[0.6rem] text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg font-medium mb-1 transition text-[0.9rem]">
        <i class="bi bi-house w-5 text-center" style="color: #6366f1;"></i> Home
      </a>

      <a href="{{ url('/dentist') }}"
        class="flex items-center gap-3 px-3 py-[0.6rem] text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg font-medium mb-1 transition text-[0.9rem]">
        <i class="bi bi-calendar-event w-5 text-center" style="color: #ec4899;"></i> Calendar
      </a>

      <a href="{{ url('/past-records') }}"
        class="flex items-center gap-3 px-3 py-[0.6rem] text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg font-medium mb-1 transition text-[0.9rem]">
        <i class="bi bi-clock-history w-5 text-center" style="color: #8b5cf6;"></i> History
      </a>

      <a href="{{ url('/dentist-profile') }}"
        class="flex items-center gap-3 px-3 py-[0.6rem] bg-white text-slate-900 shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-slate-100 rounded-lg font-semibold mb-1 transition text-[0.9rem]">
        <i class="bi bi-person-badge w-5 text-center" style="color: #10b981;"></i> Profile
      </a>

      <div class="flex-1"></div>
      <a href="{{ route('logout') }}" id="logoutBtn"
        class="flex items-center justify-center gap-2 px-3 py-[0.6rem] text-slate-600 hover:bg-slate-100 border border-slate-200 rounded-lg font-semibold transition mt-auto text-[0.9rem]"
        title="Sign Out">
        <i class="bi bi-box-arrow-left" style="color: #475569;"></i> Sign Out
      </a>
    </aside>

    <!-- Main Content Wrapper -->
    <div class="flex-1 flex flex-col overflow-hidden bg-white">

      <!-- Topbar matching dentist pages -->
      <div class="px-8 py-6 shrink-0 border-b border-slate-100">
        <div class="text-[0.85rem] font-medium text-slate-500">Dashboard / <span
            class="font-semibold text-slate-900">Dentist Profile</span></div>
        <div class="flex justify-between items-end mt-4">
          <div>
            <h2 class="font-bold text-[1.75rem] text-slate-900 mb-1">Dentist Profile</h2>
            <p class="text-[0.9rem] text-slate-500 m-0">View and manage dentist information.</p>
          </div>
        </div>
      </div>

      <!-- Content Area -->
      <div class="flex-1 overflow-y-auto bg-white custom-scrollbar dentist-content">
        <div class="profile-card">

          @php
            $docRoom = $dentist->room ?? (($dentist->dentist_id ?? 1) == 2 ? 'Room 1' : 'Room 2');
            $docMdc = $dentist->license_number ?? ('MDC-2024-' . (1000 + ($dentist->dentist_id ?? 1)));
            $docAvatar = (!empty($dentist->photo_path) && !str_contains($dentist->photo_path, 'assets/img/')) ? asset($dentist->photo_path) : asset('assets/images/default-profile.jpg');
            $docExpiry = $dentist->apc_expiry_date ? \Illuminate\Support\Carbon::parse($dentist->apc_expiry_date)->format('Y-m-d') : '2026-12-31';
            $docJoinDate = $dentist->join_date ? \Illuminate\Support\Carbon::parse($dentist->join_date)->format('Y-m-d') : '2024-01-01';
          @endphp
          <div class="profile-header">
            <div class="profile-avatar-wrapper">
              <img src="{{ $docAvatar }}" alt="{{ $dentist->full_name ?? 'Dentist' }}" class="profile-avatar" id="profileImageBorder" onerror="this.src='{{ asset('assets/images/default-profile.jpg') }}'">
              <span class="profile-status-badge" id="profileLicenseBadge"></span>

              <!-- Camera Overlay to Upload New Photo in Edit Mode -->
              <label for="profileImageUpload" id="profileImageUploadLabel" class="profile-camera-overlay d-none"
                title="Upload New Photo">
                <i class="fa-solid fa-camera fa-xl"></i>
                <span class="upload-overlay-text">Upload Photo</span>
              </label>
              <input type="file" id="profileImageUpload" style="display: none;" accept="image/jpeg,image/png">

              <!-- Small Remove / Delete Badge Button (Trash Can Icon fa-trash) -->
              <button type="button" id="deleteAvatarBadgeBtn" class="avatar-delete-badge d-none"
                title="Remove / Delete Photo" aria-label="Remove / Delete Photo">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>

            <div class="profile-info-wrapper">
              <div class="profile-title-row">
                <div>
                  <h2 class="profile-name" id="profileName">{{ $dentist->full_name ?? 'Dentist' }}</h2>
                  <p class="profile-role" id="profileRole">{{ $dentist->specialisation ?? 'Dental Specialist' }} • {{ $docRoom }}</p>
                </div>

                <div class="d-flex align-items-center gap-2">
                  <button type="button" class="btn-cancel-profile d-none" id="cancelEditProfileBtn">
                    <i class="fa-solid fa-xmark"></i> <span>Cancel</span>
                  </button>
                  <button class="btn-edit-profile" id="editProfileBtn">
                    <i class="fa-solid fa-pen text-slate-400"></i> <span>Edit Profile</span>
                  </button>
                </div>
              </div>

              <p class="profile-description" id="profileDescription">
                {{ $dentist->experience ? $dentist->experience . ' — ' : '' }}Registered dental practitioner specializing in {{ $dentist->specialisation ?? 'General Dentistry' }} at Klinik Pergigian Sofea Taman Tas ({{ $docRoom }}).
              </p>
            </div>
          </div>

          <div class="profile-body">
            <!-- Section 1: Personal Information -->
            <div class="profile-section-header">
              <div>
                <h3 class="profile-section-title">Personal Information</h3>
                <p class="text-xs text-slate-500 mt-0.5 mb-0">Doctor credentials and contact details</p>
              </div>
            </div>

            <div class="profile-form-grid">
              <div>
                <label class="form-label" for="inputFullName">Full Name</label>
                <input type="text" id="inputFullName" value="{{ $dentist->full_name ?? '' }}" class="form-input" disabled>
              </div>
              <div>
                <label class="form-label" for="inputAge">Age</label>
                <input type="text" id="inputAge" value="{{ $dentist->age ?? '34 Years' }}" class="form-input" disabled>
              </div>
              <div>
                <label class="form-label" for="inputEmail">Email Address</label>
                <input type="email" id="inputEmail" value="{{ $dentist->email ?? '' }}" class="form-input" disabled>
              </div>
              <div>
                <label class="form-label" for="inputPhone">Phone Number</label>
                <input type="tel" id="inputPhone" value="{{ $dentist->phone ?? '' }}" class="form-input" disabled>
              </div>
              <div>
                <label class="form-label" for="inputJoinDate">Join Date</label>
                <input type="date" id="inputJoinDate" value="{{ $docJoinDate }}" class="form-input" disabled>
              </div>
              <div>
                <label class="form-label" for="inputExperience">Clinical Experience</label>
                <input type="text" id="inputExperience" value="{{ $dentist->experience ?? ('5+ Years (' . ($dentist->specialisation ?? 'General Dentistry') . ')') }}" class="form-input" disabled>
              </div>
            </div>

            <!-- Hidden Inputs to preserve form logic -->
            <input type="hidden" id="inputLicense" value="{{ $docMdc }}">
            <input type="hidden" id="inputLicenseExpiry" value="{{ $docExpiry }}">

            <!-- Section 2: Medical Dental Council (MDC) & Annual Practising Certificate (APC) -->
            <div class="mt-8 pt-6 border-t border-slate-100">
              <div class="profile-section-header mb-4">
                <div class="flex items-center gap-2">
                  <i class="bi bi-shield-check text-emerald-600 text-lg"></i>
                  <h3 class="profile-section-title m-0">Annual Practising Certificate (APC) & Regulatory Status</h3>
                </div>
                <div class="license-toggle-wrapper">
                  <span class="license-label">Certificate Status:</span>
                  <div class="d-flex align-items-center gap-2 flex-wrap">
                    <div class="license-badge-pill" id="licenseStatusBadge">
                      <span class="license-badge-dot"></span>
                      <span id="licenseStatusText">Active</span>
                    </div>
                    <span class="license-duration-tag" id="licenseDurationTag" title="Duration until license renewal">
                      <span id="licenseDurationCountdown"><i class="fa-regular fa-clock me-1"></i> Calculating...</span>
                    </span>
                  </div>
                </div>
              </div>

              <!-- Regulatory 3-Card Display Grid -->
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <!-- Card 1: MDC Registration -->
                <div class="bg-slate-50 border border-slate-200/90 rounded-xl p-4 flex flex-col justify-between shadow-xs">
                  <div>
                    <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">MDC License Number</div>
                    <div class="text-sm font-bold text-slate-800 font-mono" id="displayMdcLicense">{{ $docMdc }}</div>
                  </div>
                  <div class="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5">
                    <i class="bi bi-patch-check text-emerald-600"></i> Registered Malaysian Practitioner
                  </div>
                </div>

                <!-- Card 2: Validity Range -->
                <div class="bg-slate-50 border border-slate-200/90 rounded-xl p-4 flex flex-col justify-between shadow-xs">
                  <div>
                    <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">APC Validity Period</div>
                    <div class="text-sm font-bold text-slate-800" id="displayApcRange">01 Jan 2026 — 31 Dec 2026</div>
                  </div>
                  <div class="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5" id="displayApcExpiryDate">
                    <i class="fa-regular fa-calendar-check text-blue-500"></i> Valid until 31 Dec 2026
                  </div>
                </div>

                <!-- Card 3: Self-Service Renewal Button -->
                <div class="bg-slate-50 border border-slate-200/90 rounded-xl p-4 flex flex-col justify-between shadow-xs">
                  <div>
                    <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Doctor Renewal Action</div>
                    <div class="text-xs font-semibold text-slate-700">Self-service certificate extension</div>
                  </div>
                  <button type="button" id="btnOpenRenewApcModal" onclick="openRenewModal()"
                    class="mt-3 w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2"
                    style="background-color: #0d9488 !important; color: #ffffff !important;">
                    <i class="bi bi-arrow-repeat text-sm"></i> Renew APC License
                  </button>
                </div>
              </div>

              <!-- Information & Compliance Banner -->
              <div class="mt-4 p-3.5 bg-teal-50 border border-teal-100/80 rounded-xl flex items-start gap-2.5 text-xs text-teal-900 leading-relaxed">
                <i class="bi bi-info-circle-fill text-teal-600 text-base shrink-0 mt-0.5"></i>
                <div>
                  <strong>Malaysian Dental Council Compliance:</strong> Practitioners are independently responsible for maintaining and renewing their Annual Practising Certificate (APC). Renewing your certificate here updates clinic operational compliance records immediately.
                </div>
              </div>
            </div>

            <!-- Section 3: Scheduled Leave Dates (MySQL dentist_leave) -->
            <div class="mt-8 pt-6 border-t border-slate-100">
              <div class="profile-section-header mb-4">
                <div class="flex items-center gap-2">
                  <i class="bi bi-calendar-x text-amber-600 text-lg"></i>
                  <h3 class="profile-section-title m-0">Scheduled Leave Dates</h3>
                </div>
                <span class="text-xs text-slate-500">Blocks booking slots on your approved leave dates</span>
              </div>

              <form id="dentistLeaveForm" class="grid grid-cols-1 md:grid-cols-12 gap-3 mb-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div class="md:col-span-4">
                  <label class="form-label" for="selfLeaveDate">Leave Date</label>
                  <input type="date" id="selfLeaveDate" class="form-input bg-white" required>
                </div>
                <div class="md:col-span-5">
                  <label class="form-label" for="selfLeaveReason">Reason</label>
                  <input type="text" id="selfLeaveReason" class="form-input bg-white" placeholder="e.g., Annual Leave / Conference">
                </div>
                <div class="md:col-span-3 flex items-end">
                  <button type="submit" class="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5" style="background-color:#0f172a !important; color:#ffffff !important;">
                    <i class="bi bi-plus-circle"></i> Add Leave
                  </button>
                </div>
              </form>

              <div id="selfLeaveList" class="space-y-2"></div>
            </div>

          </div>
        </div>
      </div>
    </div>

    <!-- Toast notifications container -->
    <div class="toast-container" id="toastContainer"></div>

  </div>

  
  <!-- Modal: Renew Annual Practising Certificate (APC) -->
  <div id="renewLicenseModal"
    class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 hidden transition-opacity duration-200" style="display: none;">
    <div class="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all mx-4">
      
      <!-- Modal Header -->
      <div class="bg-slate-900 text-white px-6 py-4 flex justify-between items-center border-b border-slate-800">
        <div class="flex items-center gap-2.5">
          <i class="bi bi-patch-check-fill text-teal-400 text-lg"></i>
          <h3 class="font-bold text-sm tracking-wide text-white m-0">Renew Annual Practising Certificate (APC)</h3>
        </div>
        <button type="button" id="btnCloseRenewModal" onclick="closeRenewModal()" class="text-slate-400 hover:text-white p-1 rounded-lg transition">
          <i class="fa-solid fa-xmark text-lg leading-none"></i>
        </button>
      </div>

      <!-- Modal Body -->
      <div class="p-6 space-y-4">
        <!-- Doctor Identity Box -->
        <div class="p-3.5 bg-slate-50 border border-slate-200/90 rounded-xl flex items-center gap-3.5">
          <img src="{{ asset('assets/images/default-profile.jpg') }}" alt="Doctor" id="renewModalAvatar"
            class="w-12 h-12 rounded-full object-cover border-2 border-teal-600 shrink-0">
          <div class="flex-1 min-w-0">
            <h4 class="font-bold text-slate-900 text-sm truncate m-0" id="renewModalDocName">{{ $dentist->full_name ?? 'Dentist' }}</h4>
            <p class="text-xs text-slate-500 m-0 truncate" id="renewModalDocRole">{{ $dentist->specialisation ?? 'General Dentistry' }} • {{ $docRoom }}</p>
            <span class="inline-block mt-1 px-2 py-0.5 bg-slate-200 text-slate-700 text-[10px] font-mono font-bold rounded" id="renewModalDocMdc">
              {{ $docMdc }}
            </span>
          </div>
        </div>

        <!-- Expiry Transition Box -->
        <div class="grid grid-cols-5 items-center p-4 bg-slate-50 border border-slate-200/90 rounded-xl text-center">
          <div class="col-span-2">
            <div class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Current Expiry</div>
            <div class="text-sm font-bold text-slate-900 mt-1" id="renewCurrentExpiry">31 Dec 2026</div>
            <div class="text-xs font-semibold mt-0.5 text-slate-500" id="renewCurrentCountdown">59 days remaining</div>
          </div>
          <div class="col-span-1 flex justify-center">
            <i class="fa-solid fa-arrow-right text-teal-600 text-base"></i>
          </div>
          <div class="col-span-2">
            <div class="text-[10px] uppercase font-bold text-teal-700 tracking-wider">Renewed Expiry</div>
            <div class="text-sm font-bold text-teal-700 mt-1" id="renewNewExpiry">31 Dec 2027</div>
            <div class="text-xs font-semibold text-teal-600 mt-0.5" id="renewNewCountdown">424d (13m) left (Active)</div>
          </div>
        </div>

        <!-- Select Renewal Term -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5" for="renewTermSelect">Select Renewal Term</label>
          <select id="renewTermSelect" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500">
            <option value="annual_eoy" selected>Annual MDC Renewal (+1 Year to 31 Dec)</option>
            <option value="plus_1_year">Plus 1 Year (+1 Year)</option>
            <option value="plus_6_months">Plus 6 Months (+6 Months)</option>
            <option value="custom">Custom Expiry Date</option>
          </select>
        </div>

        <!-- Custom Date Input Group (Hidden by default) -->
        <div id="renewCustomDateGroup" class="hidden">
          <label class="block text-xs font-bold text-slate-700 mb-1.5" for="renewCustomExpiryInput">Custom Expiry Date</label>
          <input type="date" id="renewCustomExpiryInput" class="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500">
        </div>

        <!-- MDC Alert -->
        <div class="p-3 bg-teal-50 border border-teal-100 rounded-xl text-teal-900 text-xs flex items-start gap-2.5">
          <i class="bi bi-info-circle-fill text-teal-600 text-sm shrink-0 mt-0.5"></i>
          <span class="leading-relaxed">Malaysian Dental Council (MDC) Annual Practising Certificates typically run on annual cycles ending on 31 December.</span>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex justify-between items-center">
        <button type="button" id="btnCancelRenewModal" onclick="closeRenewModal()" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs rounded-lg transition">Cancel</button>
        <button type="button" id="btnConfirmRenewLicense" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-1.5" style="background-color: #0d9488 !important; color: #ffffff !important;">
          <i class="bi bi-check2-circle text-sm"></i> Confirm & Renew License
        </button>
      </div>
    </div>
  </div>
  <!-- Scripts -->
  <script>
    window.SERVER_DATA = {
      dentist: @json($dentist)
    };
  </script>
  <script src="{{ asset('assets/js/mock-data.js') }}"></script>
  <script src="{{ asset('assets/js/app.js?v=7') }}"></script>
  <script src="{{ asset('assets/js/dentist-profile.js?v=7') }}"></script>
</body>

</html>