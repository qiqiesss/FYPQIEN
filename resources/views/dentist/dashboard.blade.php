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
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <meta name="api-base" content="{{ url('/api') }}">
  <script>
    window.SERVER_DATA = {
      appointments: @json($appointments),
      dentist: @json($dentist)
    };
  </script>
  <title>Klinik Pergigian Sofea Taman Tas - Queue & Appointment</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" />
  <link rel="stylesheet" href="{{ asset('assets/css/dentist.css?v=3') }}">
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
        class="flex items-center gap-3 px-3 py-[0.6rem] bg-white text-slate-900 shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-slate-100 rounded-lg font-semibold mb-1 transition text-[0.9rem]">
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
      <div class="px-6 py-4 shrink-0">
        <div class="text-[0.85rem] font-medium text-slate-500">Dashboard / <span
            class="font-semibold text-slate-900">Calendar</span></div>
        <div class="flex justify-between items-end mt-2">
          <div>
            <h2 class="font-bold text-[1.5rem] text-slate-900 mb-0.5">Queue & Appointment</h2>
            <p class="text-[0.85rem] text-slate-500 m-0">Overview Patient List</p>
          </div>
          <div class="flex items-center space-x-3">
            <div
              class="flex items-center space-x-2 {{ $apcBadgeClasses }} px-3 py-1.5 rounded-full text-xs font-semibold border">
              <span class="w-2 h-2 rounded-full {{ $apcDotClass }} animate-pulse"></span>
              <span>{{ $apcLabel }}</span>
            </div>
            <div class="relative w-64">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <i class="fa-solid fa-magnifying-glass text-sm"></i>
              </span>
              <input type="text" placeholder="Search patient or ID..."
                class="w-full bg-slate-50 text-sm pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
            </div>
            <button id="calendarViewBtn"
              class="p-2 hover:bg-slate-100 rounded-lg text-slate-500 border border-transparent hover:border-slate-200 transition cursor-pointer"
              title="Full Year Overview & Month Picker">
              <i class="fa-regular fa-calendar"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Main Content Container (Expanded horizontally for larger calendar display) -->
      <div
        class="flex flex-1 overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] mx-3.5 mb-3.5 mt-0">
        <main class="flex-1 flex flex-col bg-white overflow-hidden border-r border-slate-200 min-w-0">

          <!-- Month Navigation & Controls Header -->
          <div class="bg-white px-5 py-2.5 border-b border-slate-200 flex justify-between items-center shrink-0">
            <div class="flex items-center space-x-3">
              <div class="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200/80">
                <button id="prevMonthBtn"
                  class="w-7 h-7 flex items-center justify-center rounded-md text-slate-600 hover:bg-white hover:text-slate-900 transition shadow-xs"
                  title="Previous Month">
                  <i class="fa-solid fa-chevron-left text-xs"></i>
                </button>
                <button id="todayBtn"
                  class="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-white hover:text-slate-900 rounded-md transition shadow-xs">
                  Today
                </button>
                <button id="nextMonthBtn"
                  class="w-7 h-7 flex items-center justify-center rounded-md text-slate-600 hover:bg-white hover:text-slate-900 transition shadow-xs"
                  title="Next Month">
                  <i class="fa-solid fa-chevron-right text-xs"></i>
                </button>
              </div>
              <button id="monthYearBtn"
                class="flex items-center gap-2 group px-2 py-1 -ml-1 rounded-lg hover:bg-slate-100 transition cursor-pointer text-left"
                title="Click to view full year & select month">
                <h2 id="monthYearTitle"
                  class="text-base font-bold text-slate-800 tracking-tight group-hover:text-blue-600 transition">
                  September 2024</h2>
                <i class="fa-solid fa-chevron-down text-xs text-slate-400 group-hover:text-blue-600 transition"></i>
              </button>
            </div>

            <div class="flex items-center space-x-2">
              <span
                class="text-xs bg-blue-50 text-blue-700 font-semibold px-3 py-1 rounded-full border border-blue-100 flex items-center gap-1.5">
                <i class="fa-solid fa-user-doctor text-blue-500"></i> {{ $docName }} • Schedule
              </span>
            </div>
          </div>

          <!-- 7-Day Column Headers (Pill style matching reference) -->
          <div class="grid grid-cols-7 gap-2 px-3 py-2 border-b border-slate-100 bg-white shrink-0">
            <div class="bg-[#eceef2] text-slate-600 text-xs font-semibold py-1 rounded-lg text-center tracking-wide">
              Sunday</div>
            <div class="bg-[#eceef2] text-slate-600 text-xs font-semibold py-1 rounded-lg text-center tracking-wide">
              Monday</div>
            <div class="bg-[#eceef2] text-slate-600 text-xs font-semibold py-1 rounded-lg text-center tracking-wide">
              Tuesday</div>
            <div class="bg-[#eceef2] text-slate-600 text-xs font-semibold py-1 rounded-lg text-center tracking-wide">
              Wednesday</div>
            <div class="bg-[#eceef2] text-slate-600 text-xs font-semibold py-1 rounded-lg text-center tracking-wide">
              Thursday</div>
            <div class="bg-[#eceef2] text-slate-600 text-xs font-semibold py-1 rounded-lg text-center tracking-wide">
              Friday</div>
            <div class="bg-[#eceef2] text-slate-600 text-xs font-semibold py-1 rounded-lg text-center tracking-wide">
              Saturday</div>
          </div>

          <!-- Monthly Grid Content (Scrollable calendar container with regular size blocks) -->
          <div id="calendar-grid"
            class="flex-1 overflow-y-auto p-3 bg-slate-50/40 custom-scrollbar grid grid-cols-7 gap-2 auto-rows-min">
            <!-- Dynamically populated via assets/js/dentist.js?v=7 -->
          </div>
        </main>

        <!-- Details Information Aside (New Modern Box Style matching reference) -->
        <aside
          class="w-80 bg-white flex flex-col border-l border-slate-200 shrink-0 overflow-y-auto p-4 space-y-3 custom-scrollbar h-full">

          <!-- Box 1: Selected Event / Appointment Card -->
          <div
            class="bg-[#f1f3f7] rounded-2xl p-4 border border-slate-200/50 shadow-xs transition-all cursor-pointer hover:border-slate-300 group flex flex-col flex-1"
            id="sideEventCard" onclick="openDetailedModalFromSide()">
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Selected event</span>
              <span id="side-status-badge"
                class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                In Consultation
              </span>
            </div>
            <h3 id="side-patient-name"
              class="text-base font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors">
              No appointment selected
            </h3>
            <p id="side-appt-time" class="text-xs text-slate-500 font-medium mt-0.5">
              Select a date or appointment from the calendar
            </p>
            <p id="side-treatment-name" class="text-[11px] text-blue-700 font-semibold mt-1 mb-0"></p>

            <!-- Side Allergy / Contraindication Alert -->
            <div id="side-allergy-alert"
              class="hidden my-2.5 p-2.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-red-700">
              <i class="fa-solid fa-triangle-exclamation text-red-500 mt-0.5 text-xs"></i>
              <div class="text-[11px] font-semibold leading-tight flex-1">
                <span class="font-bold uppercase tracking-wider text-[10px] text-red-800 block">Contraindication Alert</span>
                <span id="side-allergy-text">Allergic to Penicillin</span>
              </div>
            </div>

            <!-- Clinical Notes Section (Expanded to fit available vertical space) -->
            <div class="mt-3 pt-3 border-t border-slate-200/70 flex flex-col flex-1" onclick="event.stopPropagation()">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <i class="fa-regular fa-clipboard text-slate-500"></i> Post-Treatment Notes
                </span>
                <button type="button" onclick="openDetailedModalFromSide()"
                  class="text-[11px] text-blue-600 hover:underline font-semibold flex items-center gap-1">
                  <i class="fa-solid fa-up-right-from-square text-[9px]"></i> View Full
                </button>
              </div>
              <textarea id="side-edit-notes" oninput="syncSideNotesToState(this.value)"
                placeholder="Enter clinical examination & post-treatment notes..."
                class="w-full flex-1 bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none min-h-[160px] leading-relaxed"></textarea>
              <div id="side-last-updated" class="text-[10px] text-slate-400 font-medium mt-1.5 text-right"></div>
            </div>

            <!-- Primary Clinical Status Actions: Check In & Complete -->
            <div id="sideStatusActionContainer" class="mt-3 pt-3 border-t border-slate-200/70 flex gap-2"
              onclick="event.stopPropagation()">
              <button type="button" id="btnSideCheckIn" onclick="handleSideCheckIn()"
                class="flex-1 h-10 px-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
                style="background-color: #2563eb !important; color: #ffffff !important;">
                <i class="fa-solid fa-box-arrow-in-right"></i> Check In
              </button>
              <button type="button" id="btnSideComplete" onclick="handleSideComplete()"
                class="flex-1 h-10 px-3 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
                style="background-color: #16a34a !important; color: #ffffff !important;">
                <i class="fa-solid fa-check"></i> Complete
              </button>
            </div>
          </div>

          <!-- Footer Actions (Save button with full width 40px height) -->
          <div class="pt-1 flex items-center shrink-0">
            <button type="button" onclick="saveSideChanges()"
              class="w-full h-10 px-4 text-xs font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition shadow-xs shadow-blue-500/20 flex items-center justify-center gap-1.5"
              style="background-color: #2563eb !important; color: #ffffff !important;">
              <i class="fa-solid fa-check"></i> Save Changes
            </button>
          </div>
        </aside>

      </div>

      <div id="patient-modal"
        class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 hidden transition-opacity duration-200">
        <div
          class="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-150 mx-4">

          <!-- Header -->
          <div class="bg-slate-900 text-white px-5 py-4 flex justify-between items-center border-b border-slate-800">
            <div class="flex items-center space-x-2.5">
              <i class="fa-solid fa-file-medical text-blue-400 text-base"></i>
              <h3 class="font-bold text-sm tracking-wide text-white">Patient Appointment Details</h3>
            </div>
            <button onclick="closePatientModal()"
              class="text-slate-400 hover:text-white p-1 rounded-lg transition hover:bg-slate-800">
              <i class="fa-solid fa-xmark text-lg leading-none"></i>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-5 space-y-3.5 max-h-[78vh] overflow-y-auto text-xs bg-[#f8fafc] custom-scrollbar">

            <!-- Critical Allergy Alert Banner in Modal -->
            <div id="modal-allergy-alert"
              class="hidden p-3 bg-red-50 border border-red-300 rounded-xl flex items-start gap-2.5 text-red-800 shadow-xs">
              <i class="fa-solid fa-triangle-exclamation text-red-600 text-sm mt-0.5"></i>
              <div>
                <span class="font-bold uppercase text-[10px] tracking-wider text-red-700 block">Critical Medical
                  Alert</span>
                <span id="modal-allergy-text" class="font-semibold text-xs text-red-900">Patient has documented allergy:
                  Penicillin</span>
              </div>
            </div>

            <!-- Card 1: Patient Information -->
            <div
              class="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.02)] space-y-2">
              <h4
                class="font-bold text-slate-700 uppercase text-[10px] tracking-wider pb-1.5 border-b border-slate-100 mb-2">
                Patient Information</h4>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <span class="text-slate-500 font-medium">Full Name:</span>
                <span id="modal-patient-name" class="col-span-2 font-bold text-slate-900 uppercase">MS. ZAHRAH BINTI
                  ABDULLAH</span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <span class="text-slate-500 font-medium">Date of Birth:</span>
                <span id="modal-patient-dob" class="col-span-2 text-slate-800">18 MAY 1988 (36 Years)</span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <span class="text-slate-500 font-medium">Gender:</span>
                <span id="modal-patient-gender" class="col-span-2 text-slate-800">Female</span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <span class="text-slate-500 font-medium">Patient ID:</span>
                <span id="modal-patient-id" class="col-span-2 font-bold text-blue-600">BRIEF-414301</span>
              </div>
            </div>

            <!-- Card 2: Appointment Specs -->
            <div
              class="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.02)] space-y-2">
              <h4
                class="font-bold text-slate-700 uppercase text-[10px] tracking-wider pb-1.5 border-b border-slate-100 mb-2">
                Appointment Specs</h4>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <span class="text-slate-500 font-medium">Appointment ID:</span>
                <span id="modal-appt-id" class="col-span-2 font-bold text-slate-900">APT-783421</span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-xs items-center">
                <span class="text-slate-500 font-medium">Status:</span>
                <div class="col-span-2">
                  <span id="modal-status-badge"
                    class="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] inline-block">Completed</span>
                </div>
              </div>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <span class="text-slate-500 font-medium">Date & Time:</span>
                <span id="modal-time" class="col-span-2 font-bold text-slate-900">23 SEP 2024, 09:00 AM - 09:30
                  AM</span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-xs items-center">
                <span class="text-slate-500 font-medium">Duration Status:</span>
                <div class="col-span-2">
                  <span id="modal-duration-status"
                    class="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-semibold text-[10px] inline-block border border-slate-200">30m
                    (On Schedule)</span>
                </div>
              </div>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <span class="text-slate-500 font-medium">Assigned To:</span>
                <span id="modal-assigned-to" class="col-span-2 text-slate-800">{{ strtoupper($docName) }} ({{ $docRoom }})</span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <span class="text-slate-500 font-medium">Reason:</span>
                <span id="modal-reason" class="col-span-2 text-slate-800">Follow-up Consultation & Vital Check</span>
              </div>
            </div>

            <!-- Card 3: Contact & Post-Treatment Clinical Notes -->
            <div
              class="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.02)] space-y-2.5">
              <h4
                class="font-bold text-slate-700 uppercase text-[10px] tracking-wider pb-1.5 border-b border-slate-100 mb-2">
                Contact & Post-Treatment Notes</h4>
              <div class="grid grid-cols-3 gap-2 text-xs items-center">
                <span class="text-slate-500 font-medium">Contact Number:</span>
                <input type="text" id="modal-edit-phone"
                  class="col-span-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
              <div class="grid grid-cols-3 gap-2 text-xs items-center">
                <span class="text-slate-500 font-medium">Email:</span>
                <input type="text" id="modal-edit-email"
                  class="col-span-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
              <div class="grid grid-cols-3 gap-2 text-xs items-start pt-1">
                <span class="text-slate-500 font-medium pt-1.5">Post-Treatment Notes:</span>
                <textarea id="modal-edit-notes" rows="3"
                  placeholder="Enter post-treatment notes, procedures done, or prescriptions..."
                  class="col-span-2 bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"></textarea>
              </div>
            </div>

          </div>

          <!-- Footer -->
          <div
            class="bg-slate-100/90 px-6 py-3.5 border-t border-slate-200 flex justify-between items-center flex-wrap gap-2">
            <span id="modal-last-updated" class="text-[11px] text-slate-500 font-medium">Last updated: 23 Sep 2024,
              11:45 AM</span>
            <div class="flex items-center space-x-2">
              <button type="button" id="btnModalCheckIn" onclick="handleModalCheckIn()"
                class="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-xs transition flex items-center gap-1.5"
                style="background-color: #2563eb !important; color: #ffffff !important;">
                <i class="fa-solid fa-box-arrow-in-right"></i> Check In
              </button>
              <button type="button" id="btnModalComplete" onclick="handleModalComplete()"
                class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs transition flex items-center gap-1.5"
                style="background-color: #16a34a !important; color: #ffffff !important;">
                <i class="fa-solid fa-check"></i> Complete
              </button>
              <button onclick="savePatientModalChanges()"
                class="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-lg shadow-xs transition">Save
                Changes</button>
              <button onclick="closePatientModal()"
                class="px-3 py-2 bg-slate-200/90 hover:bg-slate-300 text-slate-700 font-semibold text-xs rounded-lg transition">Close</button>
            </div>
          </div>
        </div>
      </div> <!-- End Patient Modal -->

      <!-- Day Overview Modal for +N more appointments -->
      <div id="day-overflow-modal"
        class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 hidden transition-opacity duration-200">
        <div
          class="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all mx-4">
          <div class="bg-slate-900 text-white px-5 py-4 flex justify-between items-center">
            <div>
              <h3 id="day-overflow-title" class="font-bold text-sm tracking-wide text-white">Daily Appointments</h3>
              <p class="text-[11px] text-slate-400 m-0">Click any appointment to view clinical details</p>
            </div>
            <button onclick="closeDayOverflowModal()" class="text-slate-400 hover:text-white p-1 rounded-lg">
              <i class="fa-solid fa-xmark text-lg leading-none"></i>
            </button>
          </div>
          <div id="day-overflow-list" class="p-4 space-y-2 max-h-[60vh] overflow-y-auto bg-slate-50 custom-scrollbar">
            <!-- Dynamically populated -->
          </div>
        </div>
      </div>

      <!-- Full Year Calendar & Month Picker Modal -->
      <div id="yearOverviewModal"
        class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 hidden transition-opacity duration-200 p-4">
        <div
          class="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all flex flex-col max-h-[92vh]">

          <!-- Modal Header -->
          <div class="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shrink-0">
            <div class="flex items-center gap-3">
              <div
                class="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-400/40 text-blue-400 flex items-center justify-center text-base">
                <i class="fa-regular fa-calendar-days"></i>
              </div>
              <div>
                <h3 class="font-bold text-base tracking-wide text-white flex items-center gap-2">
                  Full Year Calendar
                  <span class="text-xs font-normal text-slate-400">• Select a month to jump</span>
                </h3>
                <p class="text-[11px] text-slate-400 m-0">Click any month to instantly view its appointments and
                  schedule</p>
              </div>
            </div>

            <!-- Year Switcher in Header -->
            <div
              class="flex items-center gap-2 bg-slate-800/90 px-2 py-1 rounded-xl border border-slate-700/80 shadow-xs">
              <button id="yearModalPrevBtn"
                class="w-7 h-7 flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition"
                title="Previous Year">
                <i class="fa-solid fa-chevron-left text-xs"></i>
              </button>
              <span id="yearModalDisplay"
                class="font-bold text-sm px-2 text-white min-w-[55px] text-center tracking-wider">2026</span>
              <button id="yearModalNextBtn"
                class="w-7 h-7 flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition"
                title="Next Year">
                <i class="fa-solid fa-chevron-right text-xs"></i>
              </button>
            </div>

            <!-- Close Button -->
            <button onclick="closeYearOverviewModal()"
              class="text-slate-400 hover:text-white p-1.5 rounded-lg transition" title="Close Modal">
              <i class="fa-solid fa-xmark text-lg leading-none"></i>
            </button>
          </div>

          <!-- 12 Months Grid Body -->
          <div class="p-5 md:p-6 overflow-y-auto flex-1 bg-slate-50/50 custom-scrollbar">
            <div id="yearMonthsGrid" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
              <!-- Dynamically populated by renderYearMonthsGrid() -->
            </div>
          </div>

          <!-- Modal Footer -->
          <div
            class="bg-white px-6 py-3 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500 shrink-0">
            <div class="flex items-center gap-4 text-[11px]">
              <span class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-blue-600"></span> Currently Active
              </span>
              <span class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Current Real Month
              </span>
            </div>
            <div class="flex items-center gap-2">
              <button id="yearModalCurrentMonthBtn"
                class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition">
                <i class="fa-solid fa-calendar-day me-1 text-slate-500"></i> Go to Current Month
              </button>
              <button onclick="closeYearOverviewModal()"
                class="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs rounded-lg transition">
                Close
              </button>
            </div>
          </div>

        </div>
      </div>

      <div class="toast-container" id="toastContainer"></div>

      <!-- Scripts -->
      <script src="{{ asset('assets/js/mock-data.js?v=15') }}"></script>
      <script src="{{ asset('assets/js/app.js?v=7') }}"></script>
      <script src="{{ asset('assets/js/dentist.js?v=7') }}"></script>


      <!-- Floating Hover Popover for Appointment Details -->
      <div id="calendar-hover-popover"
        class="fixed z-50 hidden opacity-0 transition-opacity duration-150 transform -translate-x-1/2 -translate-y-full mb-2 cursor-pointer select-none"
        style="filter: drop-shadow(0 10px 25px rgba(0,0,0,0.12));">
        <div class="bg-white rounded-xl border border-slate-200 p-3.5 w-64 text-xs shadow-xl space-y-2">
          <div class="flex items-center justify-between">
            <span id="popover-status"
              class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Completed</span>
            <span id="popover-id" class="text-[10px] font-semibold text-slate-400">BRIEF-000001</span>
          </div>
          <div>
            <h4 id="popover-name" class="font-bold text-slate-900 text-xs leading-snug">Patient Name</h4>
            <p id="popover-treatment" class="text-[11px] text-blue-600 font-medium">Scaling & Polishing</p>
          </div>
          <div class="pt-1.5 border-t border-slate-100 space-y-1 text-slate-600 text-[11px]">
            <div class="flex items-center gap-1.5">
              <i class="fa-regular fa-clock text-slate-400 text-[10px] w-3"></i>
              <span id="popover-time" class="font-medium text-slate-700">10:00 AM - 10:30 AM</span>
            </div>
            <div class="flex items-center gap-1.5">
              <i class="fa-solid fa-phone text-slate-400 text-[10px] w-3"></i>
              <span id="popover-phone">+6012-345-6781</span>
            </div>
          </div>
          <div
            class="text-[10px] text-slate-400 italic pt-1 border-t border-slate-50 flex items-center justify-between group-hover:text-blue-600">
            <span>Click to view details</span>
            <i class="fa-solid fa-arrow-pointer text-[9px]"></i>
          </div>
        </div>
        <!-- Little Arrow Tooltip Point -->
        <div class="w-3 h-3 bg-white border-r border-b border-slate-200 transform rotate-45 mx-auto -mt-1.5 shadow-xs">
        </div>
      </div>

    </div>
  </div>

</body>

</html>