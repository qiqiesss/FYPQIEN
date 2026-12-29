<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <meta name="api-base" content="{{ url('/api') }}">
  <meta name="booking-url" content="{{ route('appointments.store') }}">
  <script>
    window.SERVER_DATA = {
      appointments: @json($appointments),
      dentists: @json($dentists),
      treatments: @json($treatments),
      patients: @json($patients ?? [])
    };
  </script>
  <title>Klinik Pergigian Sofea Taman Tas — Calendar</title>
  <!-- Bootstrap 5 CSS -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet" />
  <!-- Bootstrap Icons -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" />
  <link rel="stylesheet" href="{{ asset('assets/css/styles.css?v=2') }}" />
  <link rel="stylesheet" href="{{ asset('assets/css/front-desk.css?v=7') }}" />
</head>

<body class="app admin">

  <div class="app-container">

    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="user-profile">
        <div class="user-avatar" style="background: transparent;">
          <img src="{{ asset('assets/images/icon.jpg') }}" alt="Klinik Sofea Logo"
            style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">
        </div>
        <div>
          <div class="fw-bold" style="font-size: 0.9rem; color: #0f172a;">Klinik Sofea.</div>
          <div style="font-size: 0.7rem; color: #64748b;" data-role-badge>Admin Staff</div>
        </div>
      </div>

      <div class="nav-label">My Pages</div>
      <a href="{{ url('/front-desk') }}" class="nav-item active">
        <i class="bi bi-grid-1x2" style="color: #6366f1;"></i> Front Desk
      </a>
      <a href="{{ url('/reminders') }}" class="nav-item" id="remindersLink">
        <i class="bi bi-chat-dots" style="color: #ec4899;"></i> Reminders
      </a>
      <a href="{{ url('/dentist-management') }}" class="nav-item" id="dentistLink">
        <i class="bi bi-person-badge" style="color: #10b981;"></i> Dentist
      </a>
      <a href="{{ url('/past-records') }}" class="nav-item" id="pastRecordsLink">
        <i class="bi bi-clock-history" style="color: #8b5cf6;"></i> Past Records
      </a>

      <div class="mt-auto">
        <a href="{{ route('logout') }}" class="btn btn-light w-100 text-start border d-flex align-items-center" id="logoutBtn"
          style="color: #475569; font-weight: 600; text-decoration: none;">
          <i class="bi bi-box-arrow-left me-2"></i> Sign Out
        </a>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content" id="dashboard">

      <!-- Topbar -->
      <div class="topbar">
        <div class="breadcrumb-text">Dashboard / <span>Calendar</span></div>
        <div class="header-section">
          <div class="header-title">
            <h2>Calendar</h2>
            <p>Appointment Schedule Overview.</p>
          </div>
          <div class="header-actions d-flex gap-2">
            <button class="btn btn-white border shadow-sm d-flex align-items-center fw-medium px-3 py-2 bg-white"
              onclick="showTodayStats()">
              <i class="bi bi-bar-chart-fill me-2 text-secondary"></i> Today Stats
            </button>
            <button class="btn btn-teal text-white shadow-sm d-flex align-items-center fw-medium px-3 py-2"
              id="mockNewBtn" style="background-color: var(--primary-teal); border: none;">
              <i class="bi bi-plus-lg me-2"></i> New Appointment
            </button>
          </div>
        </div>
        <!-- Real-Time Patient Call-In Alert Banner -->
        <div id="patientCallBannerContainer" class="mt-3" style="display: none;"></div>
      </div>

      <!-- Calendar Workspace (Option 1: Side Panel next to Calendar) -->
      <div class="calendar-workspace">
        <div class="calendar-container">
          <!-- Main Toolbar -->
          <div class="calendar-toolbar">
            <div class="d-flex align-items-center gap-2 gap-sm-3 flex-shrink-0 text-nowrap">
              <div class="fw-bold text-dark fs-5"><i class="bi bi-calendar-event text-teal me-2"></i> <span
                  id="scheduleTitleLabel">All Scheduled</span></div>
              <span class="badge bg-light text-secondary border px-2 py-1 fw-normal" id="appointmentCountBadge">0
                Appointments Today</span>
            </div>
            <div class="d-flex align-items-center gap-2 flex-nowrap ms-auto">
              <div class="input-group input-group-sm" style="width: 150px;">
                <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
                <input type="text" class="form-control border-start-0 ps-0 shadow-none" id="searchInput"
                  placeholder="Search patient...">
              </div>
              <!-- Multi-Dentist Chair Switcher -->
              <div class="dropdown">
                <button class="btn btn-outline-secondary btn-sm dropdown-toggle text-nowrap" type="button"
                  data-bs-toggle="dropdown" id="dentistFilterBtn">
                  <i class="bi bi-person-badge me-1"></i> Chair: <span id="currentDentistText">All Chairs</span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow-sm" id="dentistFilterDropdown">
                  <li><a class="dropdown-item dentist-filter-opt active" href="#" data-dentist-id="All"><i class="bi bi-people me-2"></i> All Chairs (All Doctors)</a></li>
                  <li><hr class="dropdown-divider"></li>
                  @foreach($dentists as $doc)
                    <li>
                      <a class="dropdown-item dentist-filter-opt" href="#" data-dentist-id="{{ $doc->dentist_id }}">
                        <i class="bi bi-person-fill {{ $doc->dentist_id == 1 ? 'text-teal' : 'text-primary' }} me-2"></i>
                        {{ $doc->full_name }} ({{ $doc->dentist_id == 1 ? 'Room 2' : ($doc->dentist_id == 2 ? 'Room 1' : 'Room ' . $doc->dentist_id) }})
                      </a>
                    </li>
                  @endforeach
                </ul>
              </div>

              <div class="dropdown">
                <button class="btn btn-outline-secondary btn-sm dropdown-toggle text-nowrap" type="button"
                  data-bs-toggle="dropdown">
                  <i class="bi bi-funnel me-1"></i> Filter: <span id="currentFilterText">All</span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow-sm" id="filterDropdown">
                  <li><a class="dropdown-item filter-opt" href="#" data-status="All">All Statuses</a></li>
                  <li><a class="dropdown-item filter-opt" href="#" data-status="Scheduled">Scheduled</a></li>
                  <li><a class="dropdown-item filter-opt" href="#" data-status="In Progress"><span class="badge bg-primary text-white me-1" style="font-size:0.65rem;">Active</span> In Progress</a></li>
                  <li><a class="dropdown-item filter-opt" href="#" data-status="Waiting">Waiting</a></li>
                  <li><a class="dropdown-item filter-opt" href="#" data-status="Completed">Completed</a></li>
                  <li><a class="dropdown-item filter-opt" href="#" data-status="Canceled">Canceled</a></li>
                  <li><a class="dropdown-item filter-opt" href="#" data-status="Past Scheduled">Past Scheduled</a></li>
                  <li><a class="dropdown-item filter-opt" href="#" data-status="No-Show">No-Show</a></li>
                </ul>
              </div>
            </div>
          </div>

          <!-- Scrollable calendar area (sub-toolbar and timeline slots) -->
          <div class="calendar-scrollable-body" id="calendarScrollableBody">
            <!-- Sub-Toolbar (Date navigation & View Toggles) -->
            <div class="calendar-subtoolbar">
              <div class="d-flex align-items-center gap-2 flex-nowrap text-nowrap">
                <h5 class="mb-0 fw-bold text-dark me-1" id="dateLabel" style="font-size: 1.15rem; white-space: nowrap;">
                  Loading...</h5>
                <div class="btn-group btn-group-sm shadow-sm" role="group">
                  <button type="button" class="btn btn-outline-secondary" id="prevDay" title="Previous Day"><i
                      class="bi bi-chevron-left"></i></button>
                  <button type="button" class="btn btn-outline-secondary" id="nextDay" title="Next Day"><i
                      class="bi bi-chevron-right"></i></button>
                </div>
                <input type="date" id="datePickerInput" class="form-control form-control-sm border shadow-none"
                  style="width: 135px;" title="Jump to date">
              </div>
              <div class="d-flex align-items-center gap-2 flex-nowrap ms-auto">
                <div class="btn-group btn-group-sm shadow-sm" role="group">
                  <button type="button" class="btn btn-outline-secondary active" id="dayViewBtn">Day</button>
                  <button type="button" class="btn btn-outline-secondary" id="weekViewBtn">Week</button>
                </div>
                <div class="btn-group btn-group-sm shadow-sm" role="group" aria-label="Back to Today">
                  <button type="button" class="btn btn-teal text-white active text-nowrap" id="todayBtn"
                    style="background-color: var(--primary-teal);"><i class="bi bi-arrow-clockwise"></i> Today</button>
                </div>
              </div>
            </div>

            <div class="timeline-view" id="slotTable" aria-live="polite">
              <!-- JS dynamically populates -->
            </div>
          </div>
        </div> <!-- End Calendar Container -->

        <!-- Treatment Reference Panel -->
        <aside class="treatment-panel">
          <div class="treatment-heading">
            <div>
              <span class="eyebrow">REFERENCE</span>
              <h3>Treatments</h3>
              <p>Appointment durations</p>
            </div>
            <span class="count" id="treatmentCountBadge">09</span>
          </div>

          <div class="treatment-list" id="treatmentList">
            <div class="treatment">
              <i style="--c:#22bd69"></i>
              <div><b>Check-up & Consultation</b><small>30 min</small></div>
            </div>
            <div class="treatment">
              <i style="--c:#4285f4"></i>
              <div><b>Scaling & Polishing</b><small>30 min</small></div>
            </div>
            <div class="treatment">
              <i style="--c:#f59e0b"></i>
              <div><b>Dental Fillings</b><small>30 min</small></div>
            </div>
            <div class="treatment">
              <i style="--c:#ef4444"></i>
              <div><b>Tooth Extraction</b><small>30 min</small></div>
            </div>
            <div class="treatment">
              <i style="--c:#06b6d4"></i>
              <div><b>Teeth Whitening</b><small>60 min</small></div>
            </div>
            <div class="treatment">
              <i style="--c:#a855f7"></i>
              <div><b>Minor Oral Surgery (MOS)</b><small>60 min</small></div>
            </div>
            <div class="treatment">
              <i style="--c:#ec4899"></i>
              <div><b>Crowns & Dental Bridges</b><small>60 min</small></div>
            </div>
            <div class="treatment">
              <i style="--c:#8b5cf6"></i>
              <div><b>Veneers</b><small>60 min</small></div>
            </div>
            <div class="treatment">
              <i style="--c:#0d9488"></i>
              <div><b>Braces Consultation & Treatment</b><small>45 min</small></div>
            </div>
          </div>
        </aside>
      </div> <!-- End Calendar Workspace -->

      <!-- Hidden required elements for JS backward-compatibility -->
      <div id="progressStrip" class="hidden" style="display: none;"></div>
      <div id="progressPct" class="hidden" style="display: none;"></div>
      <div id="progressFill" class="hidden" style="display: none;"></div>
      <span id="statScheduled" class="hidden" style="display: none;">0</span>
      <span id="statCompleted" class="hidden" style="display: none;">0</span>
      <span id="statFree" class="hidden" style="display: none;">0</span>
      <strong id="sumTotal" class="hidden" style="display: none;">0</strong>
      <strong id="sumCompleted" class="hidden" style="display: none;">0</strong>
      <strong id="sumRemaining" class="hidden" style="display: none;">0</strong>
      <ul id="summaryList" class="hidden" style="display: none;"></ul>
      <div id="accessDenied" class="hidden" style="display: none;"></div>

    </main>
  </div>

  <!-- Analytics / Today Stats Modal -->
  <div class="modal fade" id="analyticsModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg rounded-4">
        <div class="modal-header bg-light border-0 py-3">
          <h5 class="modal-title fw-bold"><i class="bi bi-bar-chart-fill text-teal me-2"></i> Today's Clinical Summary
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body p-4 text-center">
          <div class="row g-3">
            <div class="col-4">
              <div class="p-3 bg-light rounded-3">
                <h3 class="fw-bold text-teal mb-0" id="statTotalCount">0</h3>
                <span class="text-muted" style="font-size: 0.75rem;">Total Booked</span>
              </div>
            </div>
            <div class="col-4">
              <div class="p-3 bg-light rounded-3">
                <h3 class="fw-bold text-success mb-0" id="statCompletedCount">0</h3>
                <span class="text-muted" style="font-size: 0.75rem;">Completed</span>
              </div>
            </div>
            <div class="col-4">
              <div class="p-3 bg-light rounded-3">
                <h3 class="fw-bold text-warning mb-0" id="statPendingCount">0</h3>
                <span class="text-muted" style="font-size: 0.75rem;">Pending</span>
              </div>
            </div>
          </div>
          <div class="mt-4 text-start">
            <div class="d-flex justify-content-between mb-1">
              <span class="text-muted small">Dentist Schedule Utilization</span>
              <span class="small fw-bold text-dark" id="utilizationRateLabel">0%</span>
            </div>
            <div class="progress" style="height: 10px;">
              <div class="progress-bar bg-success" role="progressbar" style="width: 0%;">0%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- New Appointment Modal -->
  <div class="modal fade" id="appointmentModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg rounded-4">
        <div class="modal-header bg-light border-0 py-3">
          <h5 class="modal-title fw-bold text-dark" id="modalTitle"><i class="bi bi-calendar-plus text-teal me-2"></i>
            Book New
            Appointment</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body p-4">
          <form id="appointmentForm" novalidate>
            <div class="mb-3">
              <label class="form-label fw-semibold small">Patient Full Name</label>
              <input type="text" class="form-control" id="patientName" name="patientName" list="patientDatalist"
                required autocomplete="off" placeholder="Start typing name...">
              <datalist id="patientDatalist"></datalist>
            </div>
            <div class="row mb-3">
              <div class="col-md-6">
                <label class="form-label fw-semibold small">Phone Number</label>
                <input type="text" class="form-control" id="phoneNumber" name="phoneNumber" required
                  placeholder="+60 12-345 6789">
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold small">Date</label>
                <input type="date" class="form-control" id="modalDate" name="modalDate" required>
              </div>
            </div>
            <div class="row mb-3">
              <div class="col-md-6">
                <label class="form-label fw-semibold small">Time Slot</label>
                <select class="form-select" id="modalTimeSlot" name="modalTimeSlot"></select>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold small">Treatment Type</label>
                <select class="form-select" id="treatmentType" name="treatmentType" required>
                  <option value="">Select treatment</option>
                </select>
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold small">Assigned Dentist</label>
              <select class="form-select" id="modalDentist" name="modalDentist">
                @foreach($dentists as $doc)
                  <option value="{{ $doc->dentist_id }}" {{ $doc->dentist_id == 1 ? 'selected' : '' }}>
                    {{ $doc->full_name }} ({{ $doc->dentist_id == 1 ? 'Room 2' : ($doc->dentist_id == 2 ? 'Room 1' : 'Room ' . $doc->dentist_id) }})
                  </option>
                @endforeach
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold small">Clinical Notes / Remarks</label>
              <textarea class="form-control" id="notes" name="notes" rows="2"
                placeholder="Optional notes..."></textarea>
            </div>
            <div class="form-error-panel hidden alert alert-danger p-2 small" id="formErrorPanel">
              <span id="formErrorText"></span>
            </div>
            <div class="d-flex justify-content-end gap-2 mt-4">
              <button type="button" class="btn btn-light px-4" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn text-white px-4 fw-semibold"
                style="background-color: var(--primary-teal);">Confirm Booking</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>

  <!-- Appointment Details Modal -->
  <div class="modal fade" id="appointmentDetailModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered" style="max-width: 575px;">
      <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
        <div class="modal-header border-0 pb-0 pt-4 px-4">
          <h5 class="modal-title fw-bold text-dark d-flex align-items-center fs-5">
            <i class="bi bi-info-circle me-2 text-secondary fs-6"></i> Appointment Details
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body p-4 pt-3">

          <div class="p-3 rounded-4 mb-4" id="detailHeaderBg" style="background-color: #f0fdf4;">
            <h4 class="fw-bold text-dark mb-2" id="detailPatientName">Patient Name</h4>
            <span class="badge-status d-inline-block" id="detailStatusPill"
              style="background: #166534; color: white; border-radius: 4px; padding: 4px 8px; font-size: 0.75rem; border: none;">Status</span>
          </div>

          <div class="row g-3 mb-3">
            <div class="col-6">
              <div class="text-muted small mb-1">Treatment</div>
              <div class="fw-bold text-dark" id="detailTreatment">Treatment Name</div>
            </div>
            <div class="col-6">
              <div class="text-muted small mb-1">Time Slot</div>
              <div class="fw-bold text-dark" id="detailTime">00:00 AM - 00:00 AM</div>
            </div>
            <div class="col-6">
              <div class="text-muted small mb-1">Patient Phone</div>
              <div class="fw-bold text-dark font-monospace" id="detailPhone">-</div>
            </div>
            <div class="col-6">
              <div class="text-muted small mb-1">Status</div>
              <select class="form-select form-select-sm fw-semibold" id="detailStatusSelect" aria-label="Appointment Status">
                <option value="Scheduled">Scheduled</option>
                <option value="Waiting">Waiting</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Canceled">Canceled</option>
                <option value="No-Show">No-Show</option>
              </select>
            </div>
            <div class="col-6">
              <div class="text-muted small mb-1">Assigned Dentist</div>
              <div class="fw-bold text-dark" id="detailDentist">Dr. Name</div>
            </div>
            <div class="col-6">
              <div class="text-muted small mb-1">Location</div>
              <div class="fw-bold text-dark" id="detailLocation">Room 2 - KPSTT Taman Tas</div>
            </div>
          </div>

          <div class="mb-4">
            <div class="text-muted small mb-1 fw-medium"><i class="bi bi-card-text me-1 text-teal"></i> Clinical Notes /
              Remarks</div>
            <div class="p-3 bg-light rounded-3 text-dark small" id="detailNotes"
              style="min-height: 48px; border: 1px solid #e2e8f0; white-space: pre-wrap; font-size: 0.85rem; line-height: 1.45;">
              No remarks recorded for this appointment.</div>
          </div>

          <!-- Treatment Timing & Overrun Alert Section -->
          <div class="p-3 rounded-3 mb-3 border" id="detailTimingSection" style="display: none; background: #f8fafc;">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="small fw-bold text-secondary"><i class="bi bi-stopwatch me-1 text-teal"></i> Treatment Timing
                & Completion</span>
              <span id="detailTimingBadge" class="badge"></span>
            </div>
            <div class="small text-dark mt-1" id="detailTimingSummary"></div>
            <div class="alert alert-warning py-2 px-3 small mt-2 mb-0 align-items-start gap-2"
              id="detailOverrunNotice" style="display: none;">
              <i class="bi bi-exclamation-triangle-fill text-warning flex-shrink-0 mt-0.5"></i>
              <div id="detailOverrunNoticeText"></div>
            </div>
          </div>

          <hr class="border-secondary opacity-25 mb-3 mt-2">

          <div class="d-flex justify-content-between align-items-center gap-2 pt-2 flex-wrap modal-footer-actions">
            <div>
              <button type="button" class="btn btn-outline-danger align-items-center gap-1.5 fw-medium px-3 py-2"
                id="btnCancelAppt" style="display: inline-flex; font-size: 0.85rem;">
                <i class="bi bi-x-circle"></i> Cancel Appt
              </button>
              <button type="button" class="btn btn-outline-danger align-items-center gap-1.5 fw-medium px-3 py-2"
                id="btnNoShowAppt" style="display: none; font-size: 0.85rem;">
                <i class="bi bi-person-x"></i> Mark as No-Show
              </button>
            </div>
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <button type="button"
                class="btn btn-outline-secondary btn-reschedule align-items-center gap-1.5 fw-medium px-3 py-2" style="display: inline-flex; font-size: 0.85rem;">
                <i class="bi bi-calendar-event"></i> Reschedule
              </button>
              <button type="button" class="btn btn-primary btn-checkin-active align-items-center gap-1.5 fw-bold px-3 py-2"
                id="btnCheckInAppt" style="display: inline-flex; font-size: 0.85rem; background: #2563eb !important; color: #ffffff !important; font-weight: 700 !important; border: 1px solid #1d4ed8 !important; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.45) !important;">
                <i class="bi bi-box-arrow-in-right"></i> Check In
              </button>
              <button type="button" class="btn btn-success align-items-center gap-1.5 fw-medium px-3 py-2"
                id="btnCompleteAppt" style="background-color: #15803d; border-color: #15803d; display: inline-flex; font-size: 0.85rem;">
                <i class="bi bi-check-circle"></i> Complete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Complete Appointment & Timing Monitor Modal -->
  <div class="modal fade" id="completeApptModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg rounded-4">
        <div class="modal-header border-0 pb-0 pt-4 px-4">
          <h5 class="modal-title fw-bold text-dark d-flex align-items-center fs-5">
            <i class="bi bi-check2-circle me-2 text-success fs-5"></i> Complete Treatment & Monitor Duration
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body p-4 pt-3">
          <p class="text-muted small mb-3">Record actual treatment completion time to monitor clinic schedule flow and
            alert for patient wait times.</p>

          <div class="bg-light p-3 rounded-3 border mb-3">
            <div class="row g-2 small">
              <div class="col-6"><span class="text-muted">Patient:</span> <strong class="d-block text-dark"
                  id="compModalPatient"></strong></div>
              <div class="col-6"><span class="text-muted">Treatment:</span> <strong class="d-block text-dark"
                  id="compModalTreatment"></strong></div>
              <div class="col-6"><span class="text-muted">Scheduled Slot:</span> <strong class="d-block text-dark"
                  id="compModalSlot"></strong></div>
              <div class="col-6"><span class="text-muted">Expected Duration:</span> <strong class="d-block text-dark"
                  id="compModalDuration"></strong></div>
            </div>
          </div>

          <div class="mb-3">
            <label class="form-label fw-semibold small d-flex justify-content-between">
              <span>Actual Treatment End Time</span>
              <span class="text-muted fw-normal">24-hour time</span>
            </label>
            <div class="input-group">
              <span class="input-group-text bg-white"><i class="bi bi-clock text-teal"></i></span>
              <input type="time" class="form-control fw-bold" id="compActualTimeInput" required>
              <button type="button" class="btn btn-outline-secondary btn-sm" id="btnSetCurrentTime">Set Current
                Time</button>
            </div>
          </div>

          <!-- Calculated Timing Status Box -->
          <div class="p-3 rounded-3 border mb-3" id="compTimingCard" style="background: #f8fafc;">
            <div class="d-flex align-items-center justify-content-between">
              <span class="small text-muted fw-semibold">Timing Analysis:</span>
              <span id="compTimingBadge" class="badge"></span>
            </div>
            <div class="small mt-1 text-dark" id="compTimingDiffText"></div>
          </div>

          <!-- Next Patient Delay Alert -->
          <div class="alert alert-warning p-3 rounded-3 small mb-0" id="compNextPatientAlert" style="display: none;">
            <div class="d-flex gap-2">
              <i class="bi bi-exclamation-triangle-fill text-warning fs-5 flex-shrink-0"></i>
              <div>
                <strong class="d-block text-dark mb-1">Upcoming Patient Delay Warning</strong>
                <span id="compNextPatientText">Treatment overran expected duration. Please notify the next upcoming
                  patient to wait for a moment.</span>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer border-0 pt-0 pb-4 px-4">
          <button type="button" class="btn btn-light px-3" data-bs-dismiss="modal">Cancel</button>
          <button type="button" class="btn btn-success px-4 fw-semibold d-flex align-items-center gap-2"
            id="confirmCompleteBtn" style="background-color: #15803d; border-color: #15803d;">
            <i class="bi bi-check-lg"></i> Confirm & Mark Completed
          </button>
        </div>
      </div>
    </div>
  </div>
  <!-- Cancel Confirmation Modal -->
  <div class="modal fade" id="cancelConfirmModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered modal-sm">
      <div class="modal-content border-0 shadow-lg rounded-4">
        <div class="modal-body p-4 text-center">
          <div
            class="w-12 h-12 rounded-circle bg-danger-subtle text-danger mx-auto d-flex align-items-center justify-content-center fs-2 mb-3"
            style="width: 54px; height: 54px;">
            <i class="bi bi-exclamation-triangle"></i>
          </div>
          <h5 class="fw-bold mb-1 text-dark" id="cancelConfirmTitle">Cancel Appointment?</h5>
          <p class="text-muted small mb-4" id="cancelConfirmMsg">Are you sure you want to cancel this appointment? The
            slot will be freed, and the record will be archived.</p>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-light flex-fill" data-bs-dismiss="modal">Keep</button>
            <button type="button" class="btn btn-danger flex-fill" id="confirmCancelBtn">Yes, Cancel</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="toast-container position-fixed bottom-0 end-0 p-3" id="toastContainer" style="z-index: 1060;"></div>

  <!-- Scripts -->
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
  <script src="{{ asset('assets/js/mock-data.js?v=15') }}"></script>
  <script src="{{ asset('assets/js/app.js?v=7') }}"></script>
  <script src="{{ asset('assets/js/front-desk.js?v=7') }}"></script>
</body>

</html>