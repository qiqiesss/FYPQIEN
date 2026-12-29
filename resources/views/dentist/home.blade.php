@php
  $docName = $dentist->full_name ?? 'Doctor';
  $docRoom = $dentist->room ?? ((($dentist->dentist_id ?? 1) == 2) ? 'Room 1' : 'Room 2');
  $apcStatus = strtolower(\App\Models\Dentist::computeApcStatus($dentist->apc_expiry_date ?? null));
  $apcBadgeClasses = $apcStatus === 'expired'
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : ($apcStatus === 'expiring'
          ? 'bg-amber-50 text-amber-700 border-amber-200'
          : 'bg-emerald-50 text-emerald-700 border-emerald-200');
  $apcDotClass = $apcStatus === 'expired'
      ? 'bg-rose-500'
      : ($apcStatus === 'expiring' ? 'bg-amber-500' : 'bg-emerald-500');
  $apcLabel = $apcStatus === 'expired'
      ? 'APC Expired'
      : ($apcStatus === 'expiring' ? 'APC Expiring Soon' : 'Active License');
@endphp
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Klinik Pergigian Sofea Taman Tas - Dentist Dashboard</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" />
  <link rel="stylesheet" href="{{ asset('assets/css/home-dentist.css?v=2') }}">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <meta name="api-base" content="{{ url('/api') }}">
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
        class="flex items-center gap-3 px-3 py-[0.6rem] bg-white text-slate-900 shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-slate-100 rounded-lg font-semibold mb-1 transition text-[0.9rem]">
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
        class="flex items-center gap-3 px-3 py-[0.6rem] text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg font-medium mb-1 transition text-[0.9rem]">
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

      <!-- Topbar matching front-desk.html -->
      <div class="px-8 py-6 shrink-0">
        <div class="text-[0.85rem] font-medium text-slate-500">Dashboard / <span
            class="font-semibold text-slate-900">Home</span></div>
        <div class="flex justify-between items-end mt-4">
          <div>
            <h2 class="font-bold text-[1.75rem] text-slate-900 mb-1">Welcome back, {{ $dentist->full_name ?? 'Doctor' }}</h2>
            <p class="text-[0.9rem] text-slate-500 m-0" id="headerDateText">Here is your daily overview.</p>
          </div>
          <div class="flex items-center space-x-3">
            <!-- Live Clinic Clock & Pulse Indicator -->
            <div
              class="flex items-center space-x-2 bg-slate-50 text-slate-700 px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 shadow-2xs"
              id="liveClockBadge" title="Clinic Real-Time Clock">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span class="font-mono text-[12px] font-bold" id="liveClockTime">--:--:--</span>
              <span class="text-[10px] text-slate-400 font-semibold uppercase tracking-wider pl-1 border-l border-slate-200">Live</span>
            </div>

            <div
              class="flex items-center space-x-2 {{ $apcBadgeClasses }} px-3 py-1.5 rounded-full text-xs font-semibold border">
              <span class="w-2 h-2 rounded-full {{ $apcDotClass }} animate-pulse"></span>
              <span>{{ $apcLabel }}</span>
            </div>
            <div class="relative w-64">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <i class="fa-solid fa-magnifying-glass text-sm"></i>
              </span>
              <input type="text" id="patientSearchInput" placeholder="Search patient or ID..."
                class="w-full bg-slate-50 text-sm pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
            </div>
            <a href="{{ url('/dentist') }}"
              class="p-2 hover:bg-slate-100 rounded-lg text-slate-500 border border-transparent hover:border-slate-200 transition"
              title="Calendar View">
              <i class="fa-regular fa-calendar"></i>
            </a>
          </div>
        </div>
      </div>

      <!-- Main Content Container -->
      <main
        class="flex-1 overflow-auto bg-white rounded-2xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] flex flex-col mx-8 mb-8 mt-2">
        <div class="p-6 space-y-6 max-w-6xl mx-auto w-full">
          <!-- Stats -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              class="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-row items-center justify-between">
              <div>
                <p class="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Patients Today</p>
                <h3 class="text-3xl font-bold text-slate-800 mt-1" id="statTotalPatients">0</h3>
                <p class="text-[11px] text-slate-400 mt-1 mb-0" id="statTotalSubtext">{{ $docName }} Clinical Schedule</p>
              </div>
              <div
                class="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-xl border border-blue-100">
                <i class="fa-solid fa-users"></i>
              </div>
            </div>

            <div
              class="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-row items-center justify-between">
              <div>
                <p class="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed</p>
                <h3 class="text-3xl font-bold text-emerald-600 mt-1" id="statCompletedPatients">0</h3>
                <p class="text-[11px] text-emerald-600 font-semibold mt-1 mb-0" id="statCompletedSubtext">Recorded today</p>
              </div>
              <div
                class="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-xl border border-emerald-100">
                <i class="fa-solid fa-circle-check"></i>
              </div>
            </div>

            <div
              class="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-row items-center justify-between">
              <div>
                <p class="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending</p>
                <h3 class="text-3xl font-bold text-amber-500 mt-1" id="statPendingPatients">0</h3>
                <p class="text-[11px] text-amber-600 font-semibold mt-1 mb-0" id="statPendingSubtext">Active in queue</p>
              </div>
              <div
                class="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center text-xl border border-amber-100">
                <i class="fa-solid fa-clock"></i>
              </div>
            </div>
          </div>

          <!-- Active Consultation Card (Visible when a patient is in consultation) -->
          <div id="activeConsultationCard"
            class="hidden p-4 bg-blue-600 text-white rounded-xl shadow-xs flex items-center justify-between border border-blue-700/30">
            <div class="flex items-center gap-3">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0"></span>
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-[10px] uppercase tracking-wider font-bold text-blue-100">Current In Consultation</span>
                  <!-- Real-time live elapsed timer badge -->
                  <span id="consultationElapsedBadge" class="bg-blue-700/60 border border-blue-400/30 text-white px-2 py-0.5 rounded-md text-[10px] font-semibold inline-flex items-center gap-1">
                    <i class="fa-solid fa-stopwatch"></i> <span id="consultationElapsedText">0 mins</span>
                  </span>
                  <!-- Real-time overrun warning badge (red alert per UC-10) -->
                  <span id="consultationOverrunBadge" class="hidden bg-rose-600 text-white border border-rose-400 px-2 py-0.5 rounded-md text-[10px] font-bold inline-flex items-center gap-1 shadow-xs">
                    <i class="fa-solid fa-triangle-exclamation"></i> +<span id="consultationOverrunText">0m</span> Overrun
                  </span>
                </div>
                <h4 class="font-bold text-base text-white mt-0.5" id="activePatientName">--</h4>
                <p class="text-xs text-blue-100 m-0" id="activePatientDetail">Consultation • {{ $docRoom }}</p>
                <div id="consultationProgressInfo" class="text-[11px] text-blue-100/90 mt-1 flex items-center gap-2">
                  <span><i class="fa-regular fa-clock me-1"></i>Started at <strong id="activeStartTime">12:00 PM</strong></span>
                  <span>•</span>
                  <span>Target: <span id="activeDuration">60 min</span></span>
                  <span id="activeRemainingWrapper">• Remaining: <strong id="activeRemainingTime">--</strong></span>
                </div>
                <!-- Live Visual Progress Bar -->
                <div class="w-full bg-blue-900/40 rounded-full h-1.5 mt-2.5 overflow-hidden border border-blue-400/30 max-w-sm">
                  <div id="consultationProgressBar" class="h-full bg-gradient-to-r from-emerald-400 to-teal-300 rounded-full transition-all duration-500" style="width: 0%;"></div>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <a href="{{ url('/dentist') }}" id="btnOpenActiveChart"
                class="px-3 py-1.5 bg-white/15 hover:bg-white/25 text-white rounded-lg text-xs font-semibold border border-white/20 transition flex items-center gap-1.5">
                <i class="fa-solid fa-notes-medical"></i> Open Notes &amp; Chart
              </a>
              <button id="btnFinishActiveConsultation"
                class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-xs" style="background-color: #16a34a !important; color: #ffffff !important; font-weight: 700 !important;">
                <i class="fa-solid fa-check"></i> Complete
              </button>
            </div>
          </div>

          <!-- Waiting for Admin Approval Card (Visible when dentist called/checked-in patient and waiting for Front Desk to verify & send in) -->
          <div id="waitingApprovalCard"
            class="hidden p-4 bg-amber-50 border border-amber-200 text-slate-800 rounded-xl shadow-xs flex items-center justify-between border-l-4 border-l-amber-500 transition">
            <div class="flex items-center gap-3.5">
              <div class="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 border border-amber-300 flex items-center justify-center shrink-0">
                <i class="fa-solid fa-hourglass-half text-lg animate-pulse"></i>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-[10px] uppercase tracking-wider font-bold text-slate-500">Consultation {{ $docRoom }} • Status</span>
                  <span class="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-amber-300 flex items-center gap-1.5 shadow-xs">
                    <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span> Waiting for Admin Approval
                  </span>
                </div>
                <h4 class="font-bold text-sm text-slate-900 mt-0.5" id="waitingApprovalHeadline">Calling Patient: <span id="waitingApprovalPatientName">--</span></h4>
                <p class="text-xs text-slate-600 m-0 mt-0.5" id="waitingApprovalSubtext">Notification sent to Front Desk. Waiting for admin to check in &amp; send patient into {{ $docRoom }}.</p>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0" id="waitingApprovalActionContainer">
              <button type="button" id="btnCancelPatientCall"
                class="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold transition flex items-center gap-1 shadow-xs">
                <i class="fa-solid fa-xmark"></i> Cancel Call
              </button>
              <button type="button" id="btnForceStartConsultation"
                class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm" style="background-color: #2563eb !important; color: #ffffff !important; font-weight: 700 !important;">
                <i class="fa-solid fa-play"></i> Start Consultation
              </button>
            </div>
          </div>

          <!-- Room Ready Card (Visible when consultation room is ready and waiting for next patient) -->
          <div id="noActiveConsultationCard"
            class="hidden p-4 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl shadow-xs flex items-center justify-between transition">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/70 flex items-center justify-center text-sm font-bold shrink-0">
                <i class="fa-solid fa-door-open"></i>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-[10px] uppercase tracking-wider font-bold text-slate-400">Consultation {{ $docRoom }} • Status</span>
                  <span class="bg-emerald-50 text-emerald-800 text-[10px] font-semibold px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1.5">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Room Ready
                  </span>
                </div>
                <h4 class="font-bold text-sm text-slate-800 mt-0.5" id="readyRoomHeadline">Ready for Next Consultation</h4>
                <p class="text-xs text-slate-500 m-0" id="readyRoomSubtext">{{ $docRoom }} is clear. Call the next patient in queue when ready.</p>
              </div>
            </div>
            <div id="readyRoomActionContainer">
              <!-- Dynamically populated with Call In Next button -->
            </div>
          </div>

          <!-- Clinic Closed / After-Hours Summary Card -->
          <div id="afterHoursCard"
            class="hidden p-4 bg-white text-slate-800 rounded-xl shadow-xs flex items-center justify-between border border-slate-200/90 border-l-4 border-l-blue-600 transition">
            <div class="flex items-center gap-3.5">
              <div id="afterHoursIconWrapper" class="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 border border-blue-200/80 flex items-center justify-center shrink-0">
                <svg class="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-[10px] uppercase tracking-wider font-bold text-slate-500">Clinic Status • Closed</span>
                  <span class="bg-blue-50 text-blue-700 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-blue-200/80 flex items-center gap-1.5">
                    <span class="w-1.5 h-1.5 rounded-full bg-blue-500"></span> <span id="afterHoursPillText">After Hours</span>
                  </span>
                  <span id="afterHoursUnclosedTag" class="hidden bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
                    <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> <span id="afterHoursUnclosedCount">1</span> Pending Checkout
                  </span>
                </div>
                <h4 class="font-bold text-sm text-slate-900 mt-0.5" id="afterHoursHeadline">Daily Clinical Wrap-Up • Session Closed</h4>
                <p class="text-xs text-slate-500 m-0 mt-0.5" id="afterHoursSubtext">Clinic operating hours ended at 5:00 PM. All scheduled procedures for today have concluded.</p>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0" id="afterHoursActionContainer">
              <a href="{{ url('/past-records') }}"
                class="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs transition shadow-xs flex items-center gap-2">
                <svg class="w-4 h-4 text-blue-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                View Full History
              </a>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Pending Queue -->
            <div class="bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col overflow-hidden">
              <div class="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                <h3 class="font-bold text-slate-800">Pending Queue</h3>
                <span
                  class="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm border border-amber-200"
                  id="pendingBadge">0
                  WAITING</span>
              </div>
              <ul class="divide-y divide-slate-100 overflow-y-auto max-h-[420px]" id="pendingQueueList">
                <!-- Dynamically populated via assets/js/home-dentist.js?v=7 -->
              </ul>
            </div>

            <!-- Completed Today -->
            <div class="bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col overflow-hidden">
              <div class="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                <h3 class="font-bold text-slate-800">Completed Today</h3>
                <span
                  class="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm border border-emerald-200"
                  id="completedBadge">0
                  DONE</span>
              </div>
              <ul class="divide-y divide-slate-100 overflow-y-auto max-h-[420px]" id="completedQueueList">
                <!-- Dynamically populated via assets/js/home-dentist.js?v=7 -->
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div> <!-- End App Container Wrapper -->

    <!-- Patient Appointment Details Modal (UC-08) -->
    <div id="patientDetailModal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
        <div class="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <p class="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-0.5">Appointment Details</p>
            <h3 class="text-base font-bold text-slate-900 m-0" id="modalPatientName">--</h3>
          </div>
          <button type="button" id="btnClosePatientDetailModal" class="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/70 transition">
            <i class="fa-solid fa-xmark text-base"></i>
          </button>
        </div>
        <div class="p-5 space-y-3 text-sm">
          <div id="modalAllergyAlert" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
            <i class="fa-solid fa-triangle-exclamation mt-0.5 text-rose-600"></i>
            <div>
              <strong class="block font-bold">Clinical / Allergy Alert</strong>
              <span id="modalAllergyText"></span>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
              <span class="text-[10px] uppercase font-bold text-slate-400 block">Status</span>
              <span class="font-semibold text-slate-800 text-xs" id="modalApptStatus">--</span>
            </div>
            <div class="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
              <span class="text-[10px] uppercase font-bold text-slate-400 block">Time Slot</span>
              <span class="font-semibold text-slate-800 text-xs" id="modalApptTime">--</span>
            </div>
            <div class="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
              <span class="text-[10px] uppercase font-bold text-slate-400 block">Phone Number</span>
              <span class="font-semibold text-slate-800 text-xs" id="modalPatientPhone">--</span>
            </div>
            <div class="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
              <span class="text-[10px] uppercase font-bold text-slate-400 block">Treatment</span>
              <span class="font-semibold text-slate-800 text-xs" id="modalApptTreatment">--</span>
            </div>
          </div>
          <div class="bg-slate-50 rounded-lg p-3 border border-slate-100">
            <span class="text-[10px] uppercase font-bold text-slate-400 block mb-1">Clinical Notes</span>
            <p class="text-xs text-slate-700 m-0 whitespace-pre-wrap" id="modalApptNotes">No clinical notes recorded yet.</p>
          </div>
        </div>
        <div class="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button type="button" id="btnDismissPatientDetailModal" class="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 bg-white border border-slate-200 rounded-lg transition">Close</button>
          <a href="{{ url('/dentist') }}" id="btnModalOpenChart" class="px-3.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition flex items-center gap-1.5">
            <i class="fa-solid fa-notes-medical"></i> Open Full Chart &amp; Notes
          </a>
        </div>
      </div>
    </div>

    <div class="toast-container" id="toastContainer"></div>

    <!-- Scripts -->
    <script>
      window.SERVER_DATA = {
        dentist: @json($dentist),
        appointments: @json($appointments),
        todayAppointments: @json($todayAppointments)
      };
    </script>
    <script src="{{ asset('assets/js/mock-data.js?v=16') }}"></script>
    <script src="{{ asset('assets/js/app.js?v=7') }}"></script>
    <script src="{{ asset('assets/js/home-dentist.js?v=7') }}"></script>

</body>

</html>