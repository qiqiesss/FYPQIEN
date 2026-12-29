<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>Klinik Pergigian Sofea Taman Tas - Dentist Management</title>
  <!-- Bootstrap 5 CSS -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet" />
  <!-- Bootstrap Icons -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <link rel="stylesheet" href="{{ asset('assets/css/styles.css') }}" />
  <link rel="stylesheet" href="{{ asset('assets/css/front-desk.css') }}" />
  <link rel="stylesheet" href="{{ asset('assets/css/dentist-management.css?v=4') }}" />
</head>

<body class="app admin">

  <div class="app-container">

    <!-- Sidebar (Layout Untouched) -->
    <aside class="sidebar">
      <div class="user-profile">
        <div class="user-avatar" style="background: transparent;">
          <img src="{{ asset('assets/images/icon.jpg') }}" alt="Logo"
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
      <a href="{{ url('/reminders') }}" class="nav-item" id="remindersLink">
        <i class="bi bi-chat-dots" style="color: #ec4899;"></i> Reminders
      </a>
      <a href="{{ url('/dentist-management') }}" class="nav-item active" id="dentistLink">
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

      <!-- Topbar (Layout Untouched) -->
      <div class="topbar pb-3 border-bottom">
        <div class="breadcrumb-text">Dashboard / <span>Dentist Management</span></div>
        <div class="header-section">
          <div class="header-title">
            <h2>Dentist Management</h2>
            <p>Manage clinic doctor profiles, specializations, surgery rooms, and APC license renewals.</p>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button class="btn btn-primary d-flex align-items-center gap-2 px-3 py-2 fw-semibold shadow-sm"
              id="addNewDentistBtn" style="background-color: #0d9488; border-color: #0d9488;">
              <i class="bi bi-person-plus-fill"></i> Add New Dentist
            </button>
          </div>
        </div>
      </div>

      <!-- Management Area -->
      <div class="dentist-mgmt-container custom-scrollbar">

        <!-- KPI / Stats Summary Row -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stat-kpi-card">
              <div class="stat-kpi-icon text-teal bg-teal-subtle">
                <i class="fa-solid fa-user-doctor"></i>
              </div>
              <div>
                <div class="stat-kpi-label">Registered Dentists</div>
                <div class="stat-kpi-value" id="kpiTotalDentists">4</div>
              </div>
            </div>
          </div>
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stat-kpi-card">
              <div class="stat-kpi-icon text-emerald bg-emerald-subtle">
                <i class="fa-solid fa-circle-check"></i>
              </div>
              <div>
                <div class="stat-kpi-label">Active on Duty</div>
                <div class="stat-kpi-value" id="kpiActiveDentists">3</div>
              </div>
            </div>
          </div>
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stat-kpi-card">
              <div class="stat-kpi-icon text-amber bg-amber-subtle">
                <i class="fa-solid fa-calendar-minus"></i>
              </div>
              <div>
                <div class="stat-kpi-label">On Scheduled Leave</div>
                <div class="stat-kpi-value" id="kpiOnLeaveDentists">1</div>
              </div>
            </div>
          </div>
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stat-kpi-card">
              <div class="stat-kpi-icon text-blue bg-blue-subtle">
                <i class="fa-solid fa-certificate"></i>
              </div>
              <div>
                <div class="stat-kpi-label">APC Medical Licenses</div>
                <div class="stat-kpi-value" id="kpiLicenseStatus">All Valid</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Filter & Search Toolbar -->
        <div class="mgmt-toolbar mb-4">
          <div class="search-box-wrapper flex-grow-1">
            <i class="fa-solid fa-magnifying-glass search-icon"></i>
            <input type="text" class="form-control search-input" id="dentistSearchInput"
              placeholder="Search dentist by name, specialty, room, or MDC license...">
            <button class="btn btn-sm btn-clear-search d-none" id="clearSearchBtn" type="button" title="Clear Search">
              <i class="bi bi-x-circle-fill"></i>
            </button>
          </div>

          <div class="d-flex align-items-center gap-2 flex-wrap">
            <select class="form-select filter-select" id="specialtyFilter" style="min-width: 170px;">
              <option value="">All Specialties</option>
              <option value="Orthodontics">Orthodontics</option>
              <option value="Pediatric">Pediatric</option>
              <option value="Endodontics">Endodontics & Surgery</option>
              <option value="Aesthetic">Aesthetic & Restorative</option>
            </select>

            <select class="form-select filter-select" id="statusFilter" style="min-width: 140px;">
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="on_leave">On Leave</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <!-- Doctor Cards Roster Grid -->
        <div class="row g-4" id="dentistsGrid">
          <!-- Dynamically populated by dentist-management.js -->
        </div>

        <!-- Empty Search State -->
        <div class="empty-roster-state d-none text-center py-5" id="emptyState">
          <i class="bi bi-person-x fs-1 text-muted mb-2"></i>
          <h5 class="fw-bold text-dark">No Dentists Found</h5>
          <p class="text-muted small">No doctor profiles match your current search criteria or filters.</p>
          <button class="btn btn-outline-secondary btn-sm px-3" id="resetFiltersBtn">Reset Filters</button>
        </div>

      </div>
    </main>

    <!-- Toast notifications container -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" id="toastContainer" style="z-index: 1060;"></div>

  </div>

  <!-- Modal: Manage / Edit Doctor Profile -->
  <div class="modal fade" id="manageDentistModal" tabindex="-1" aria-labelledby="manageDentistModalLabel"
    aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
      <div class="modal-content border-0 shadow-lg"
        style="border-radius: 16px; overflow: hidden; max-height: calc(100vh - 3rem); display: flex; flex-direction: column;">
        <div class="modal-header bg-dark text-white p-3 px-4 flex-shrink-0">
          <h5 class="modal-title fw-bold" id="manageDentistModalLabel">
            <i class="fa-solid fa-user-doctor text-teal me-2"></i> Manage Dentist Profile
          </h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>

        <form id="manageDentistForm" class="d-flex flex-column flex-grow-1 overflow-hidden" style="min-height: 0;">
          <div class="modal-body p-4 custom-scrollbar"
            style="overflow-y: auto; flex: 1 1 auto; max-height: calc(100vh - 210px);">
            <!-- Avatar & Header Overview -->
            <div class="text-center mb-3">
              <div class="modal-avatar-preview-box">
                <img src="{{ asset('assets/images/default-profile.jpg') }}" alt="Doctor" class="modal-avatar-preview-img"
                  id="editModalAvatar">
                <label for="editModalAvatarUpload" class="modal-avatar-overlay-label" title="Upload new photo">
                  <i class="fa-solid fa-camera fa-lg"></i>
                  <span>Change</span>
                </label>
                <input type="file" id="editModalAvatarUpload" style="display: none;" accept="image/*">
                <button type="button" class="btn-remove-modal-photo" id="editModalRemoveAvatarBtn"
                  title="Reset to default photo">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
              <div class="fw-bold text-dark fs-5" id="editModalDoctorNameTitle">Doctor Profile</div>
              <div class="text-muted small">Update profile, practice details, surgery room, and practicing credentials.
              </div>
            </div>

            <!-- Section 1: Personal & Practice -->
            <div class="section-subtitle-divider">
              <i class="bi bi-person-lines-fill me-1"></i> Personal & Practice Information
            </div>

            <div class="row g-3">
              <div class="col-md-7">
                <label class="form-label small fw-semibold" for="editFullName">Full Name <span
                    class="text-danger">*</span></label>
                <input type="text" class="form-control" id="editFullName" required placeholder="e.g. Dr. Zarul Ikhwan">
              </div>
              <div class="col-md-5">
                <label class="form-label small fw-semibold" for="editDisplayName">Display / Honorific Name</label>
                <input type="text" class="form-control" id="editDisplayName" placeholder="e.g. Dr. Zarul">
              </div>

              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="editRole">Specialist Title / Role <span
                    class="text-danger">*</span></label>
                <input type="text" class="form-control" id="editRole" required placeholder="e.g. Pediatric Specialist">
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="editSpecialtyCategory">Specialty Category</label>
                <select class="form-select" id="editSpecialtyCategory">
                  <option value="Orthodontics">Orthodontics</option>
                  <option value="Pediatric">Pediatric</option>
                  <option value="Endodontics">Endodontics & Surgery</option>
                  <option value="Aesthetic">Aesthetic & Restorative</option>
                  <option value="General">General Practice</option>
                </select>
              </div>

              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="editRoom">Assigned Surgery Room</label>
                <select class="form-select" id="editRoom">
                  <option value="Room 1">Room 1 (Pediatric Suite)</option>
                  <option value="Room 2">Room 2 (Orthodontic Clinic)</option>
                  <option value="Room 3">Room 3 (Surgical & Endodontics)</option>
                  <option value="Room 4">Room 4 (Aesthetic & Restorative)</option>
                  <option value="Room 5">Room 5 (Consultation Room)</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="editStatus">Practice Status</label>
                <select class="form-select" id="editStatus">
                  <option value="active">Active (On Duty)</option>
                  <option value="on_leave">On Scheduled Leave</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <!-- Section 2: Contact Information -->
            <div class="section-subtitle-divider">
              <i class="bi bi-telephone-fill me-1"></i> Contact & Communication
            </div>

            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="editEmail">Email Address <span
                    class="text-danger">*</span></label>
                <input type="email" class="form-control" id="editEmail" required placeholder="doctor@kliniksofea.com">
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Phone Number <span class="text-danger">*</span></label>
                <div class="input-group">
                  <span class="input-group-text bg-white text-dark fw-semibold" style="border-color: #cbd5e1; font-size: 0.95rem; min-width: 62px; justify-content: center; color: #1e293b;">+60</span>
                  <input type="tel" class="form-control" id="editPhone" required placeholder="12-345 6789"
                    maxlength="13" autocomplete="tel-national">
                </div>
              </div>
            </div>

            <!-- Section 3: Regulatory & MDC License (Read-Only Compliance Overview) -->
            <div class="section-subtitle-divider">
              <i class="bi bi-shield-check me-1"></i> Regulatory Credentials (MDC &amp; APC) &mdash; <span class="badge bg-secondary-subtle text-secondary fw-normal">Dentist Managed</span>
            </div>

            <div class="p-3 bg-light rounded-3 border">
              <div class="row g-3 align-items-center">
                <div class="col-md-4">
                  <div class="text-muted small fw-semibold">MDC License Number</div>
                  <div class="fw-bold text-dark font-monospace mt-1" id="viewEditLicense">MDC-2018-4921</div>
                  <input type="hidden" id="editLicense">
                </div>
                <div class="col-md-4">
                  <div class="text-muted small fw-semibold">APC Validity Period</div>
                  <div class="fw-semibold text-dark mt-1" id="viewEditApcRange">01 Jan 2026 &mdash; 31 Dec 2026</div>
                  <input type="hidden" id="editApcStart">
                  <input type="hidden" id="editApcExpiry">
                </div>
                <div class="col-md-4">
                  <div class="text-muted small fw-semibold">Compliance Status</div>
                  <div class="license-countdown-preview valid mt-1 mb-0" id="editApcCountdown" style="padding: 4px 10px;">
                    <i class="fa-regular fa-clock"></i> Calculating...
                  </div>
                </div>
                <div class="col-12 border-top pt-2 mt-2 d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <span class="text-muted small" style="font-size: 0.75rem;">
                    <i class="bi bi-info-circle text-teal me-1"></i> Annual Practising Certificate is managed &amp; renewed by the dentist via their Dentist Profile.
                  </span>
                  <button type="button" class="btn btn-sm btn-outline-teal px-3" id="editModalRemindBtn">
                    <i class="bi bi-bell-fill me-1"></i> Remind Dentist to Renew
                  </button>
                </div>
              </div>
            </div>

            <!-- Section 4: Employment & Working Schedule -->
            <div class="section-subtitle-divider">
              <i class="bi bi-calendar-week me-1"></i> Duty Schedule & Clinical Background
            </div>

            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="editExperience">Clinical Experience</label>
                <select class="form-select" id="editExperience">
                  <option value="< 1 Year">&lt; 1 Year (Junior Dentist)</option>
                  <option value="1 Year">1 Year</option>
                  <option value="2 Years">2 Years</option>
                  <option value="3 Years">3 Years</option>
                  <option value="4 Years">4 Years</option>
                  <option value="5 Years">5 Years</option>
                  <option value="6 Years">6 Years</option>
                  <option value="7 Years">7 Years</option>
                  <option value="8 Years">8 Years</option>
                  <option value="9 Years">9 Years</option>
                  <option value="10 Years">10 Years</option>
                  <option value="12 Years">12 Years</option>
                  <option value="15 Years">15 Years</option>
                  <option value="20+ Years">20+ Years (Senior Consultant)</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="editJoinDate">Join Date</label>
                <input type="date" class="form-control" id="editJoinDate">
              </div>

              <div class="col-12">
                <label class="form-label small fw-semibold mb-2">Weekly Clinic Duty Days</label>
                <div class="weekday-checkbox-group" id="editModalWeekdayGroup">
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Mon" checked> Monday
                  </label>
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Tue" checked> Tuesday
                  </label>
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Wed" checked> Wednesday
                  </label>
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Thu" checked> Thursday
                  </label>
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Fri" checked> Friday
                  </label>
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Sat"> Saturday
                  </label>
                </div>
              </div>
            </div>

          </div>

          <div class="modal-footer p-3 bg-light d-flex justify-content-between flex-shrink-0"
            style="border-top: 1px solid #e2e8f0;">
            <button type="button" class="btn btn-outline-danger d-flex align-items-center gap-1"
              id="editModalDeleteBtn">
              <i class="bi bi-trash3"></i> Delete Dentist
            </button>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-secondary px-3" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn btn-primary px-4 fw-semibold"
                style="background-color: #0d9488; border-color: #0d9488;">
                <i class="fa-solid fa-floppy-disk me-1"></i> Save Profile
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>

  <!-- Modal: Add New Dentist -->
  <div class="modal fade" id="addDentistModal" tabindex="-1" aria-labelledby="addDentistModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
      <div class="modal-content border-0 shadow-lg"
        style="border-radius: 16px; overflow: hidden; max-height: calc(100vh - 3rem); display: flex; flex-direction: column;">
        <div class="modal-header bg-dark text-white p-3 px-4 flex-shrink-0">
          <h5 class="modal-title fw-bold" id="addDentistModalLabel">
            <i class="bi bi-person-plus-fill text-teal me-2"></i> Register New Dentist
          </h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>

        <form id="addDentistForm" class="d-flex flex-column flex-grow-1 overflow-hidden" style="min-height: 0;">
          <div class="modal-body p-4 custom-scrollbar"
            style="overflow-y: auto; flex: 1 1 auto; max-height: calc(100vh - 210px);">
            <!-- Avatar Upload for New Doctor -->
            <div class="text-center mb-3">
              <div class="modal-avatar-preview-box">
                <img src="{{ asset('assets/images/default-profile.jpg') }}" alt="New Doctor" class="modal-avatar-preview-img"
                  id="addModalAvatar">
                <label for="addModalAvatarUpload" class="modal-avatar-overlay-label" title="Upload Photo">
                  <i class="fa-solid fa-camera fa-lg"></i>
                  <span>Upload</span>
                </label>
                <input type="file" id="addModalAvatarUpload" style="display: none;" accept="image/*">
                <button type="button" class="btn-remove-modal-photo" id="addModalRemoveAvatarBtn" title="Reset photo">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
              <div class="fw-bold text-dark fs-5">Add Dentist Account</div>
              <div class="text-muted small">Enter doctor credentials and assign surgery room.</div>
            </div>

            <!-- Section 1: Personal & Practice -->
            <div class="section-subtitle-divider">
              <i class="bi bi-person-lines-fill me-1"></i> Personal & Practice Details
            </div>

            <div class="row g-3">
              <div class="col-md-7">
                <label class="form-label small fw-semibold" for="addFullName">Full Name <span
                    class="text-danger">*</span></label>
                <input type="text" class="form-control" id="addFullName" required placeholder="e.g. Dr. Haziq Farhan">
              </div>
              <div class="col-md-5">
                <label class="form-label small fw-semibold" for="addDisplayName">Display / Honorific Name</label>
                <input type="text" class="form-control" id="addDisplayName" placeholder="e.g. Dr. Haziq">
              </div>

              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="addRole">Specialist Title / Role <span
                    class="text-danger">*</span></label>
                <input type="text" class="form-control" id="addRole" required
                  placeholder="e.g. Periodontist & Implantologist">
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="addSpecialtyCategory">Specialty Category</label>
                <select class="form-select" id="addSpecialtyCategory">
                  <option value="Orthodontics">Orthodontics</option>
                  <option value="Pediatric">Pediatric</option>
                  <option value="Endodontics">Endodontics & Surgery</option>
                  <option value="Aesthetic">Aesthetic & Restorative</option>
                  <option value="General" selected>General Practice</option>
                </select>
              </div>

              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="addRoom">Assigned Surgery Room</label>
                <select class="form-select" id="addRoom">
                  <option value="Room 1">Room 1 (Pediatric Suite)</option>
                  <option value="Room 2">Room 2 (Orthodontic Clinic)</option>
                  <option value="Room 3">Room 3 (Surgical & Endodontics)</option>
                  <option value="Room 4">Room 4 (Aesthetic & Restorative)</option>
                  <option value="Room 5" selected>Room 5 (Consultation Room)</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="addStatus">Initial Status</label>
                <select class="form-select" id="addStatus">
                  <option value="active" selected>Active (On Duty)</option>
                  <option value="on_leave">On Scheduled Leave</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <!-- Section 2: Contact Info -->
            <div class="section-subtitle-divider">
              <i class="bi bi-telephone-fill me-1"></i> Contact Information
            </div>

            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="addEmail">Email Address <span
                    class="text-danger">*</span></label>
                <input type="email" class="form-control" id="addEmail" required placeholder="doctor@kliniksofea.com">
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Phone Number <span class="text-danger">*</span></label>
                <div class="input-group">
                  <span class="input-group-text bg-white text-dark fw-semibold" style="border-color: #cbd5e1; font-size: 0.95rem; min-width: 62px; justify-content: center; color: #1e293b;">+60</span>
                  <input type="tel" class="form-control" id="addPhone" required placeholder="12-345 6789" maxlength="13"
                    autocomplete="tel-national">
                </div>
              </div>
            </div>

            <!-- Section 3: Regulatory & MDC License -->
            <div class="section-subtitle-divider">
              <i class="bi bi-shield-check me-1"></i> Medical Dental Council (MDC) & APC License
            </div>

            <div class="row g-3">
              <div class="col-md-4">
                <label class="form-label small fw-semibold" for="addLicense">MDC License Number</label>
                <input type="text" class="form-control" id="addLicense" placeholder="MDC-2024-XXXX">
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold" for="addApcStart">APC Start Date</label>
                <input type="date" class="form-control" id="addApcStart">
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold" for="addApcExpiry">APC Expiry Date</label>
                <input type="date" class="form-control" id="addApcExpiry">
              </div>
              <div class="col-12 mt-2">
                <div class="license-countdown-preview valid" id="addApcCountdown">
                  <i class="fa-regular fa-clock"></i> Calculating...
                </div>
              </div>
            </div>

            <!-- Section 4: Schedule & Bio -->
            <div class="section-subtitle-divider">
              <i class="bi bi-calendar-week me-1"></i> Duty Days & Clinical Background
            </div>

            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="addExperience">Clinical Experience</label>
                <select class="form-select" id="addExperience">
                  <option value="< 1 Year">&lt; 1 Year (Junior Dentist)</option>
                  <option value="1 Year">1 Year</option>
                  <option value="2 Years">2 Years</option>
                  <option value="3 Years">3 Years</option>
                  <option value="4 Years">4 Years</option>
                  <option value="5 Years" selected>5 Years</option>
                  <option value="6 Years">6 Years</option>
                  <option value="7 Years">7 Years</option>
                  <option value="8 Years">8 Years</option>
                  <option value="9 Years">9 Years</option>
                  <option value="10 Years">10 Years</option>
                  <option value="12 Years">12 Years</option>
                  <option value="15 Years">15 Years</option>
                  <option value="20+ Years">20+ Years (Senior Consultant)</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold" for="addJoinDate">Join Date</label>
                <input type="date" class="form-control" id="addJoinDate">
              </div>

              <div class="col-12">
                <label class="form-label small fw-semibold mb-2">Weekly Clinic Duty Days</label>
                <div class="weekday-checkbox-group" id="addModalWeekdayGroup">
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Mon" checked> Monday
                  </label>
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Tue" checked> Tuesday
                  </label>
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Wed" checked> Wednesday
                  </label>
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Thu" checked> Thursday
                  </label>
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Fri" checked> Friday
                  </label>
                  <label class="weekday-checkbox-label">
                    <input type="checkbox" value="Sat"> Saturday
                  </label>
                </div>
              </div>
            </div>

          </div>

          <div class="modal-footer p-3 bg-light flex-shrink-0" style="border-top: 1px solid #e2e8f0;">
            <button type="button" class="btn btn-secondary px-3" data-bs-dismiss="modal">Cancel</button>
            <button type="submit" class="btn btn-primary px-4 fw-semibold"
              style="background-color: #0d9488; border-color: #0d9488;">
              <i class="bi bi-check-lg me-1"></i> Register Dentist
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <!-- Modal: Remind Dentist to Renew APC License -->
  <div class="modal fade" id="remindDentistModal" tabindex="-1" aria-labelledby="remindDentistModalLabel"
    aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
        <div class="modal-header bg-dark text-white p-3 px-4">
          <h5 class="modal-title fw-bold" id="remindDentistModalLabel">
            <i class="bi bi-bell-fill text-warning me-2"></i> Remind Dentist to Renew APC
          </h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>

        <div class="modal-body p-4">
          <!-- Target Doctor Summary -->
          <div class="d-flex align-items-center gap-3 mb-3 p-3 rounded-3 bg-light border">
            <img src="{{ asset('assets/images/default-profile.jpg') }}" alt="Doctor" class="rounded-circle" id="remindDocAvatar"
              style="width: 52px; height: 52px; object-fit: cover; border: 2px solid #0d9488;">
            <div class="flex-grow-1">
              <div class="fw-bold text-dark fs-6" id="remindDocName">Dr. Full Name</div>
              <div class="text-muted small" id="remindDocRole">Dental Specialist</div>
              <div class="badge bg-secondary-subtle text-secondary font-monospace mt-1" id="remindDocMdc">MDC-XXXX-XXXX</div>
            </div>
          </div>

          <div class="renew-summary-card mb-3 p-3 bg-white rounded-3 border">
            <div class="row align-items-center text-center">
              <div class="col-6">
                <div class="text-muted text-uppercase" style="font-size: 0.68rem; font-weight: 700;">APC Expiry Date</div>
                <div class="fw-bold text-dark mt-1" id="remindCurrentExpiry" style="font-size: 0.95rem;">31 Dec 2026</div>
              </div>
              <div class="col-6 border-start">
                <div class="text-muted text-uppercase" style="font-size: 0.68rem; font-weight: 700;">Compliance Status</div>
                <div class="fw-bold mt-1" id="remindCurrentCountdown" style="font-size: 0.95rem;">--</div>
              </div>
            </div>
          </div>

          <!-- Reminder Notice Preview -->
          <div class="mb-3">
            <label class="form-label small fw-semibold text-muted">Reminder Notice Content</label>
            <div class="p-3 bg-light rounded-3 border text-slate-700 small" id="remindMessagePreview" style="line-height: 1.5; white-space: pre-wrap;">
              <!-- Dynamic reminder message will be populated here -->
            </div>
          </div>

          <div class="alert alert-info py-2 px-3 small d-flex align-items-center gap-2 mb-0" style="border-radius: 8px;">
            <i class="bi bi-info-circle-fill text-teal fs-5 flex-shrink-0"></i>
            <span>Dentists manage and update their Annual Practising Certificate independently via their Dentist Profile.</span>
          </div>
        </div>

        <div class="modal-footer p-3 bg-light d-flex justify-content-between align-items-center" style="border-top: 1px solid #e2e8f0;">
          <button type="button" class="btn btn-secondary px-3" data-bs-dismiss="modal">Close</button>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-primary px-3 fw-semibold" id="btnSendInAppReminder" style="background-color: #0d9488; border-color: #0d9488;">
              <i class="bi bi-check-circle me-1"></i> Mark as Reminded
            </button>
            <a href="#" target="_blank" rel="noopener noreferrer" class="btn btn-success px-3 fw-semibold" id="btnSendWaReminder">
              <i class="bi bi-whatsapp me-1"></i> Send WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal: Admin Renew APC License (UC-05) -->
  <div class="modal fade" id="adminRenewApcModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
        <div class="modal-header bg-dark text-white p-3 px-4">
          <h5 class="modal-title fw-bold">
            <i class="bi bi-patch-check-fill text-teal me-2"></i> Renew Dentist APC License
          </h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <form id="adminRenewApcForm">
          <div class="modal-body p-4">
            <div class="p-3 bg-light rounded-3 border mb-3">
              <div class="fw-bold text-dark" id="adminRenewDocName">Dr. Name</div>
              <div class="small text-muted">Current Expiry: <strong id="adminRenewCurrentExpiry">--</strong></div>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold" for="adminRenewTermSelect">Renewal Option</label>
              <select class="form-select" id="adminRenewTermSelect">
                <option value="annual_eoy">Annual MDC Cycle (Next 31 Dec)</option>
                <option value="plus_1_year">Plus 1 Year</option>
                <option value="plus_6_months">Plus 6 Months</option>
                <option value="custom">Custom Date</option>
              </select>
            </div>
            <div class="mb-3 d-none" id="adminRenewCustomGroup">
              <label class="form-label small fw-semibold" for="adminRenewCustomDate">Custom Expiry Date</label>
              <input type="date" class="form-control" id="adminRenewCustomDate">
            </div>
            <div class="small text-muted">New APC Expiry Date: <strong class="text-success" id="adminRenewPreviewDate">--</strong></div>
          </div>
          <div class="modal-footer p-3 bg-light" style="border-top: 1px solid #e2e8f0;">
            <button type="button" class="btn btn-secondary px-3" data-bs-dismiss="modal">Cancel</button>
            <button type="submit" class="btn btn-primary px-4 fw-semibold" id="btnAdminConfirmRenew"
              style="background-color: #0d9488; border-color: #0d9488;">
              <i class="bi bi-check2-circle me-1"></i> Confirm Renewal
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <!-- Modal: Manage Dentist Leave (UC-05) -->
  <div class="modal fade" id="manageLeaveModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
        <div class="modal-header bg-dark text-white p-3 px-4">
          <h5 class="modal-title fw-bold">
            <i class="bi bi-calendar-x text-warning me-2"></i> Manage Approved Leave
          </h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body p-4">
          <div class="fw-bold text-dark mb-3" id="leaveModalDocName">Dr. Name</div>
          <form id="addLeaveForm" class="p-3 bg-light rounded-3 border mb-3">
            <div class="row g-2">
              <div class="col-5">
                <label class="form-label small fw-semibold mb-1" for="leaveDateInput">Leave Date</label>
                <input type="date" class="form-control form-control-sm" id="leaveDateInput" required>
              </div>
              <div class="col-7">
                <label class="form-label small fw-semibold mb-1" for="leaveReasonInput">Reason</label>
                <input type="text" class="form-control form-control-sm" id="leaveReasonInput" placeholder="e.g., Medical Conference">
              </div>
            </div>
            <button type="submit" class="btn btn-sm btn-primary mt-2 fw-semibold" style="background-color: #0d9488; border-color: #0d9488;">
              <i class="bi bi-plus-circle me-1"></i> Add Leave Date
            </button>
          </form>
          <div class="small fw-semibold text-muted mb-2">Scheduled Leaves (MySQL)</div>
          <div id="leaveListContainer" class="d-flex flex-column gap-2" style="max-height: 220px; overflow-y: auto;"></div>
        </div>
        <div class="modal-footer p-3 bg-light" style="border-top: 1px solid #e2e8f0;">
          <button type="button" class="btn btn-secondary px-3" data-bs-dismiss="modal">Close</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Scripts -->
  <script>
    window.SERVER_DATA = {
      dentists: @json($dentists)
    };
  </script>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
  <script src="{{ asset('assets/js/mock-data.js') }}"></script>
  <script src="{{ asset('assets/js/app.js?v=7') }}"></script>
  <script src="{{ asset('assets/js/dentist-management.js?v=7') }}"></script>
</body>

</html>