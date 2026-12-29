<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <meta name="api-base" content="{{ url('/api') }}">
  <meta name="reminders-url" content="{{ url('/reminders') }}">
  <script>
    window.SERVER_DATA = {
      reminders: @json($reminders)
    };
  </script>
  <title>Klinik Pergigian Sofea Taman Tas — Reminders</title>
  <!-- Bootstrap 5 CSS -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet" />
  <!-- Bootstrap Icons -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" />
  <link rel="stylesheet" href="{{ asset('assets/css/styles.css') }}" />
  <link rel="stylesheet" href="{{ asset('assets/css/reminders.css?v=5') }}" />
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
      <a href="{{ url('/front-desk') }}" class="nav-item">
        <i class="bi bi-grid-1x2" style="color: #6366f1;"></i> Front Desk
      </a>
      <a href="{{ url('/reminders') }}" class="nav-item active" id="remindersLink">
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
    <main class="main-content">

      <!-- Hidden access denied block -->
      <section class="access-denied hidden w-100 h-100 d-flex flex-column align-items-center justify-content-center"
        id="accessDenied">
        <div class="text-center">
          <i class="bi bi-shield-lock text-danger" style="font-size: 3rem;"></i>
          <h2 class="mt-3">Access Denied</h2>
          <p class="text-muted">You do not have permission to view this page with your current role.</p>
          <button class="btn btn-dark mt-2" id="backToIndex">Return to login</button>
        </div>
      </section>

      <section class="d-flex flex-column h-100" id="remindersView">

        <!-- Topbar -->
        <div class="topbar">
          <div class="breadcrumb-text">Dashboard / <span>Reminders Queue</span></div>
          <div class="header-section">
            <div class="header-title">
              <h2>Upcoming Reminders</h2>
              <p>Click-to-chat WhatsApp reminder tracker for scheduled appointments.</p>
            </div>
          </div>
        </div>

        <!-- Toolbar -->
        <div class="toolbar flex-wrap gap-2">
          <div class="stat-chips" id="statChips"></div>
          <div class="d-flex align-items-center gap-2 ms-auto flex-wrap">
            <div class="btn-group btn-group-sm" role="group" id="dateFilterGroup" aria-label="Date Filter">
              <button type="button" class="btn btn-outline-dark active" id="filterAllUpcoming" data-filter="all">All Upcoming</button>
              <button type="button" class="btn btn-outline-dark" id="filterTomorrow" data-filter="tomorrow">Tomorrow</button>
              <button type="button" class="btn btn-outline-dark" id="filterNext7Days" data-filter="week">Next 7 Days</button>
            </div>
            <div class="btn-group btn-group-sm" role="group" id="langToggleGroup" aria-label="Template Language">
              <button type="button" class="btn btn-outline-dark active" id="langBM"
                title="Switch to Bahasa Melayu templates">BM</button>
              <button type="button" class="btn btn-outline-dark" id="langEN"
                title="Switch to English templates">EN</button>
            </div>
          </div>
        </div>

        <!-- Content Area -->
        <div class="content-area">

          <div class="note-banner">
            <i class="bi bi-info-circle-fill"></i>
            <div class="flex-grow-1">
              <strong>Semi-Automatic WhatsApp Tracker:</strong> Click <strong>Send WhatsApp</strong> to open WhatsApp Web / App with each patient's tailored reminder message. The portal will automatically track and record the status as Sent.
            </div>
          </div>

          <div class="overflow-x-auto table-card">
            <table class="modern-table">
              <thead>
                <tr>
                  <th style="padding-left: 1.5rem;">Patient</th>
                  <th>Phone</th>
                  <th>Date & Time</th>
                  <th class="text-center">Message</th>
                  <th class="text-center">Status</th>
                  <th class="text-center" style="padding-right: 1.5rem;">Action</th>
                </tr>
              </thead>
              <tbody id="remindersBody"></tbody>
            </table>
          </div>

        </div>
      </section>
    </main>
  </div>

  <!-- Message Preview Modal -->
  <div class="modal fade" id="messagePreviewModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content"
        style="border: none; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.1);">
        <div class="modal-header" style="background-color: #25D366; color: white; border-bottom: none;">
          <h5 class="modal-title fw-bold"><i class="bi bi-whatsapp me-2"></i> WhatsApp Message Preview</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body p-4"
          style="background-color: #efeae2; background-image: url('assets/images/whatsapp-bg.jpg');">
          <div class="d-flex align-items-center mb-3">
            <div class="bg-white p-2 rounded-circle shadow-sm me-3 d-flex align-items-center justify-content-center"
              style="width: 48px; height: 48px;">
              <i class="bi bi-person-fill fs-3 text-secondary"></i>
            </div>
            <div>
              <h6 class="mb-0 fw-bold" id="previewPatientName">Patient Name</h6>
              <small class="text-muted fw-medium" id="previewPatientPhone">+60 12-345 6789</small>
            </div>
          </div>

          <div class="whatsapp-bubble"
            style="background-color: #dcf8c6; padding: 12px 16px; border-radius: 12px; border-top-left-radius: 0; box-shadow: 0 1px 2px rgba(0,0,0,0.15); font-size: 0.95rem; line-height: 1.5; color: #111b21; position: relative; margin-left: 10px; max-width: 90%;">
            <div id="previewMessageContent"></div>
            <div class="text-end mt-1 d-flex align-items-center justify-content-end gap-1"
              style="font-size: 0.7rem; color: #667781;">
              <span id="previewTimestamp"></span> <i class="bi bi-check-all" style="font-size: 1.1rem;"
                id="previewReadReceipt"></i>
            </div>
          </div>
        </div>
        <div class="modal-footer bg-light border-top-0 d-flex justify-content-between">
          <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>
          <a href="#" target="_blank" rel="noopener noreferrer"
            class="btn btn-success d-inline-flex align-items-center gap-2" id="previewWaLink">
            <i class="bi bi-whatsapp"></i> Open in WhatsApp
          </a>
        </div>
      </div>
    </div>
  </div>

  <!-- Edit Message Modal -->
  <div class="modal fade" id="editMessageModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content"
        style="border: none; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.1);">
        <div class="modal-header" style="background-color: #25D366; color: white; border-bottom: 0 pb-0;">
          <h5 class="modal-title fw-bold">Edit WhatsApp Message</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <form id="editMessageForm">
          <div class="modal-body p-4 pt-3">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <label class="form-label fw-medium small text-muted mb-0">Message Content</label>
              <div class="btn-group btn-group-sm" role="group">
                <button type="button" class="btn btn-outline-secondary py-0 px-2" id="resetTemplateBM"
                  style="font-size: 0.75rem;">Reset BM</button>
                <button type="button" class="btn btn-outline-secondary py-0 px-2" id="resetTemplateEN"
                  style="font-size: 0.75rem;">Reset EN</button>
              </div>
            </div>
            <textarea class="form-control" name="editMessageContent" id="editMessageContent" rows="5"
              required></textarea>
            <input type="hidden" id="editMessageId">
            <input type="hidden" id="editApptId">
          </div>
          <div class="modal-footer border-top-0">
            <button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
            <button type="submit" class="btn btn-primary">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  </div>


  <div class="toast-container position-fixed bottom-0 end-0 p-3" id="toastContainer" style="z-index: 1060;"></div>

  <!-- Scripts -->
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
  <script src="{{ asset('assets/js/mock-data.js') }}"></script>
  <script src="{{ asset('assets/js/app.js?v=7') }}"></script>
  <script src="{{ asset('assets/js/reminders.js?v=7') }}"></script>

</body>

</html>