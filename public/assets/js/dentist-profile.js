document.addEventListener('DOMContentLoaded', function () {
  if (window.Clinic && window.Clinic.app) {
    if (window.Clinic.app.enforceRole && !window.Clinic.app.enforceRole(['dentist', 'admin'])) return;
    if (window.Clinic.app.initRoleBadge) window.Clinic.app.initRoleBadge();
    if (window.Clinic.app.initLogout) window.Clinic.app.initLogout();
  }

  const AVATAR_STORAGE_KEY = 'dentist_avatar';
  const PROFILE_STORAGE_KEY = 'kpst.v1.dentist_profile';
  const DEFAULT_AVATAR = 'assets/images/default-profile.jpg';

  const profileImage = document.getElementById('profileImageBorder');
  const imageUpload = document.getElementById('profileImageUpload');
  const uploadOverlay = document.getElementById('profileImageUploadLabel');
  const deleteBadgeBtn = document.getElementById('deleteAvatarBadgeBtn');
  const editBtn = document.getElementById('editProfileBtn');
  const cancelBtn = document.getElementById('cancelEditProfileBtn');

  // Profile text & inputs
  const profileNameEl = document.getElementById('profileName');
  const profileRoleEl = document.getElementById('profileRole');
  const profileDescEl = document.getElementById('profileDescription');

  const inputFullName = document.getElementById('inputFullName');
  const inputAge = document.getElementById('inputAge');
  const inputEmail = document.getElementById('inputEmail');
  const inputPhone = document.getElementById('inputPhone');
  const inputLicense = document.getElementById('inputLicense');
  const inputLicenseExpiry = document.getElementById('inputLicenseExpiry');
  const inputJoinDate = document.getElementById('inputJoinDate');
  const inputExperience = document.getElementById('inputExperience');
  const licensePresetGroup = document.getElementById('licensePresetGroup');

  let pendingAvatar = null;
  let isEditing = false;
  let snapshotData = {};

  // Helper: Show toast notification using Clinic toast system
  function notify(title, message, type) {
    if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
      window.Clinic.app.showToast(title, message, type);
    }
  }

  // Downsample image using HTML5 Canvas to max 300x300 JPEG
  function downsampleImage(file, maxSize = 300, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxSize) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => reject(new Error('Failed to load image into canvas'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  function getBaseUrl() {
    const origin = window.location.origin;
    const path = window.location.pathname;
    return origin + (path.match(/^.*?\/public(?=\/|$)/) || [''])[0];
  }

  function getCsrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
  }

  // 1. Load Profile & Leaves directly from MySQL SERVER_DATA
  function loadProfile() {
    const srv = (window.SERVER_DATA && window.SERVER_DATA.dentist) ? window.SERVER_DATA.dentist : null;

    if (profileImage) {
      if (srv && srv.photo_path && !srv.photo_path.includes('assets/img/')) {
        profileImage.src = srv.photo_path.startsWith('http') || srv.photo_path.startsWith('/') ? srv.photo_path : `${getBaseUrl()}/${srv.photo_path}`;
      } else {
        profileImage.src = DEFAULT_AVATAR;
      }
      profileImage.onerror = function () {
        if (!this.src.includes('default-profile.jpg')) {
          this.src = DEFAULT_AVATAR;
        }
      };
    }

    if (srv) {
      const docRoom = srv.room || (Number(srv.dentist_id) === 2 ? 'Room 1' : 'Room 2');
      const docMdc = srv.license_number || `MDC-2024-${1000 + Number(srv.dentist_id || 1)}`;
      const docExpiry = srv.apc_expiry_date ? String(srv.apc_expiry_date).substring(0, 10) : '2026-12-31';

      if (inputFullName) inputFullName.value = srv.full_name || '';
      if (inputAge) inputAge.value = srv.age || '34 Years';
      if (inputEmail) inputEmail.value = srv.email || '';
      if (inputPhone) inputPhone.value = srv.phone || '';
      if (inputJoinDate && srv.join_date) inputJoinDate.value = String(srv.join_date).substring(0, 10);
      if (inputExperience) inputExperience.value = srv.experience || `5+ Years (${srv.specialisation || 'General Dentistry'})`;
      if (inputLicense) inputLicense.value = docMdc;
      if (inputLicenseExpiry) inputLicenseExpiry.value = docExpiry;

      if (profileNameEl) profileNameEl.textContent = srv.full_name || 'Dentist';
      if (profileRoleEl) profileRoleEl.textContent = `${srv.specialisation || 'General Dentistry'} • ${docRoom}`;
      renderSelfLeaveList(srv.leaves || []);
    }

    updateLicenseDisplay(inputLicenseExpiry && inputLicenseExpiry.value ? inputLicenseExpiry.value : '2026-12-31');
  }

  function renderSelfLeaveList(leaves) {
    const listEl = document.getElementById('selfLeaveList');
    if (!listEl) return;
    if (!Array.isArray(leaves) || leaves.length === 0) {
      listEl.innerHTML = '<div class="text-xs text-slate-400 italic p-3 text-center border border-dashed border-slate-200 rounded-xl">No leave dates scheduled yet.</div>';
      return;
    }
    listEl.innerHTML = leaves.map(l => {
      const dateStr = String(l.leave_date || '').substring(0, 10);
      return `
        <div class="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl">
          <div>
            <div class="text-xs font-bold text-slate-800">${formatDateShort(dateStr)}</div>
            <div class="text-[11px] text-slate-500">${l.reason || 'Approved Leave'}</div>
          </div>
          <button type="button" class="px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg btn-remove-self-leave" data-leave-id="${l.leave_id}">
            <i class="bi bi-trash"></i> Remove
          </button>
        </div>
      `;
    }).join('');
    listEl.querySelectorAll('.btn-remove-self-leave').forEach(btn => {
      btn.addEventListener('click', async function () {
        const leaveId = this.getAttribute('data-leave-id');
        try {
          const res = await fetch(`${getBaseUrl()}/dentist/leaves/${encodeURIComponent(leaveId)}`, {
            method: 'DELETE',
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() }
          });
          if (!res.ok) {
            notify('Error', 'Could not remove leave date.', 'error');
            return;
          }
          if (window.SERVER_DATA && window.SERVER_DATA.dentist) {
            window.SERVER_DATA.dentist.leaves = (window.SERVER_DATA.dentist.leaves || []).filter(l => String(l.leave_id) !== String(leaveId));
            renderSelfLeaveList(window.SERVER_DATA.dentist.leaves);
          }
          notify('Leave Removed', 'Leave date removed from MySQL.', 'info');
        } catch (err) {
          notify('Network Error', 'Failed to remove leave date.', 'error');
        }
      });
    });
  }

  const selfLeaveForm = document.getElementById('dentistLeaveForm');
  if (selfLeaveForm) {
    selfLeaveForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const leaveDate = document.getElementById('selfLeaveDate')?.value || '';
      const reason = document.getElementById('selfLeaveReason')?.value?.trim() || 'Approved Leave';
      if (!leaveDate) return;
      try {
        const res = await fetch(`${getBaseUrl()}/dentist/leaves`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': getCsrfToken()
          },
          body: JSON.stringify({ leave_date: leaveDate, reason: reason })
        });
        const resData = await res.json().catch(() => ({}));
        if (!res.ok || !resData.success) {
          notify('Leave Error', resData.message || 'Could not schedule leave.', 'error');
          return;
        }
        if (window.SERVER_DATA && resData.dentist) {
          window.SERVER_DATA.dentist = resData.dentist;
          renderSelfLeaveList(resData.dentist.leaves || []);
        }
        selfLeaveForm.reset();
        notify('Leave Scheduled', resData.message || 'Leave date saved to MySQL.', 'success');
      } catch (err) {
        notify('Network Error', 'Could not save leave date.', 'error');
      }
    });
  }

  // Calculate duration and update the license status badge & countdown tag
  function updateLicenseDisplay(dateStr) {
    const statusPill = document.getElementById('licenseStatusBadge');
    const statusText = document.getElementById('licenseStatusText');
    const durationTag = document.getElementById('licenseDurationTag');
    const durationCountdown = document.getElementById('licenseDurationCountdown');
    const displayMdcLicense = document.getElementById('displayMdcLicense');
    const displayApcRange = document.getElementById('displayApcRange');
    const displayApcExpiryDate = document.getElementById('displayApcExpiryDate');
    const profileLicBadge = document.getElementById('profileLicenseBadge');

    if (displayMdcLicense && inputLicense) {
      displayMdcLicense.textContent = inputLicense.value || 'MDC-2018-4921';
    }

    if (!dateStr) {
      if (statusPill) statusPill.className = 'license-badge-pill';
      if (statusText) statusText.textContent = 'Active';
      if (durationCountdown) durationCountdown.innerHTML = '<i class="fa-regular fa-clock me-1"></i> No expiry set';
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(dateStr);
    expiry.setHours(0, 0, 0, 0);

    const diffMs = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    const formattedDate = expiry.toLocaleDateString('en-MY', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const yearVal = expiry.getFullYear();
    if (displayApcRange) {
      displayApcRange.textContent = `01 Jan ${yearVal} — ${formattedDate}`;
    }

    if (diffDays < 0) {
      const pastDays = Math.abs(diffDays);
      if (statusPill) statusPill.className = 'license-badge-pill expired';
      if (statusText) statusText.textContent = 'Expired';
      if (durationTag) {
        durationTag.className = 'license-duration-tag expired';
        durationTag.title = `License expired on ${formattedDate}`;
      }
      if (durationCountdown) {
        durationCountdown.innerHTML = `<i class="fa-solid fa-triangle-exclamation me-1"></i> Expired <strong>${pastDays}d</strong> ago (${formattedDate})`;
      }
      if (displayApcExpiryDate) {
        displayApcExpiryDate.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-red-500"></i> <span class="text-red-600 font-bold">Expired on ${formattedDate}</span>`;
      }
      if (profileLicBadge) {
        profileLicBadge.style.backgroundColor = '#ef4444';
        profileLicBadge.title = 'License Expired';
      }
    } else if (diffDays <= 30) {
      if (statusPill) statusPill.className = 'license-badge-pill warning';
      if (statusText) statusText.textContent = 'Expiring Soon';
      if (durationTag) {
        durationTag.className = 'license-duration-tag warning';
        durationTag.title = `Valid until ${formattedDate}`;
      }
      if (durationCountdown) {
        durationCountdown.innerHTML = `<i class="fa-solid fa-clock me-1"></i> <strong>${diffDays} day${diffDays === 1 ? '' : 's'}</strong> remaining (${formattedDate})`;
      }
      if (displayApcExpiryDate) {
        displayApcExpiryDate.innerHTML = `<i class="fa-solid fa-clock text-amber-500"></i> <span class="text-amber-700 font-bold">Expiring Soon (${diffDays}d left)</span>`;
      }
      if (profileLicBadge) {
        profileLicBadge.style.backgroundColor = '#f59e0b';
        profileLicBadge.title = 'License Expiring Soon';
      }
    } else {
      if (statusPill) statusPill.className = 'license-badge-pill';
      if (statusText) statusText.textContent = 'Active';
      if (durationTag) {
        durationTag.className = 'license-duration-tag';
        durationTag.title = `Valid until ${formattedDate}`;
      }

      let durationDescription = `${diffDays} days remaining`;
      if (diffDays > 60) {
        const months = Math.floor(diffDays / 30.4);
        durationDescription = `${diffDays} days (${months} mos) left`;
      }

      if (durationCountdown) {
        durationCountdown.innerHTML = `<i class="fa-regular fa-clock me-1"></i> <strong>${durationDescription}</strong> • ${formattedDate}`;
      }
      if (displayApcExpiryDate) {
        displayApcExpiryDate.innerHTML = `<i class="fa-regular fa-calendar-check text-blue-500"></i> Valid until ${formattedDate}`;
      }
      if (profileLicBadge) {
        profileLicBadge.style.backgroundColor = '#10b981';
        profileLicBadge.title = 'License Active';
      }
    }
  }

  loadProfile();

  // Live input listener for license expiry
  if (inputLicenseExpiry) {
    inputLicenseExpiry.addEventListener('input', function () {
      updateLicenseDisplay(this.value);
    });
  }

  // Live auto-formatting for Malaysian phone input
  if (inputPhone) {
    inputPhone.addEventListener('input', function () {
      let digits = this.value.replace(/\D/g, '');
      if (digits.startsWith('60')) digits = digits.slice(2);
      if (digits.startsWith('0')) digits = digits.slice(1);
      digits = digits.slice(0, 10);
      if (!digits) {
        this.value = '';
        return;
      }
      let formatted = '';
      if (digits.startsWith('11')) {
        if (digits.length <= 2) formatted = digits;
        else if (digits.length <= 6) formatted = `${digits.slice(0, 2)}-${digits.slice(2)}`;
        else formatted = `${digits.slice(0, 2)}-${digits.slice(2, 6)} ${digits.slice(6)}`;
      } else {
        if (digits.length <= 2) formatted = digits;
        else if (digits.length <= 5) formatted = `${digits.slice(0, 2)}-${digits.slice(2)}`;
        else if (digits.length > 9) formatted = `${digits.slice(0, 2)}-${digits.slice(2, 6)} ${digits.slice(6)}`;
        else formatted = `${digits.slice(0, 2)}-${digits.slice(2, 5)} ${digits.slice(5)}`;
      }
      this.value = '+60 ' + formatted;
    });
  }

  // Quick preset buttons (+6 Mos, +1 Year, 31 Dec)
  document.querySelectorAll('.btn-license-preset').forEach(btn => {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (!isEditing || !inputLicenseExpiry) return;
      const addMonths = parseInt(this.getAttribute('data-months'), 10);
      const now = new Date();
      if (this.getAttribute('data-preset') === 'eoy') {
        inputLicenseExpiry.value = `${now.getFullYear()}-12-31`;
      } else if (addMonths) {
        const target = new Date();
        target.setMonth(target.getMonth() + addMonths);
        const y = target.getFullYear();
        const m = String(target.getMonth() + 1).padStart(2, '0');
        const d = String(target.getDate()).padStart(2, '0');
        inputLicenseExpiry.value = `${y}-${m}-${d}`;
      }
      updateLicenseDisplay(inputLicenseExpiry.value);
    });
  });

  // 2. Picture Upload Preview with Canvas Downsampling
  if (imageUpload && profileImage) {
    imageUpload.addEventListener('change', async function (e) {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];

        const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!validTypes.includes(file.type) || file.size > 2 * 1024 * 1024) {
          notify('Invalid File', 'Please upload an image file (JPG, PNG) smaller than 2MB.', 'error');
          e.target.value = '';
          return;
        }

        try {
          const downscaledBase64 = await downsampleImage(file, 300, 0.85);
          profileImage.src = downscaledBase64;
          pendingAvatar = downscaledBase64;
          notify('Photo Selected', 'Preview updated and optimized (300px). Click "Save Profile" to commit.', 'info');
        } catch (err) {
          console.error('Image compression error:', err);
          notify('Upload Error', 'Could not process the selected image.', 'error');
        }
      }
    });
  }

  // 3. Remove Photo Action
  if (deleteBadgeBtn) {
    deleteBadgeBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();

      if (profileImage) {
        profileImage.src = DEFAULT_AVATAR;
      }
      pendingAvatar = 'default';

      if (imageUpload) {
        imageUpload.value = '';
      }

      notify('Photo Reset', 'Preview reset to default. Click "Save Profile" to apply.', 'info');
    });
  }

  // 4. Cancel Editing: Revert inputs and avatar
  function cancelEditing() {
    if (!isEditing) return;

    // Revert avatar preview
    const savedAvatar = localStorage.getItem(AVATAR_STORAGE_KEY);
    if (profileImage) {
      profileImage.src = savedAvatar || DEFAULT_AVATAR;
    }
    pendingAvatar = null;
    if (imageUpload) imageUpload.value = '';

    // Revert form fields
    if (snapshotData) {
      if (inputFullName) inputFullName.value = snapshotData.fullName || 'Dr. Zarul Ikhwan';
      if (inputAge) inputAge.value = snapshotData.age || '34 Years';
      if (inputEmail) inputEmail.value = snapshotData.email || 'dr.zarul@kliniksofea.com';
      if (inputPhone) inputPhone.value = snapshotData.phone || '+60 12-345 6789';
      if (inputLicense) inputLicense.value = snapshotData.license || 'MDC-2018-4921';
      if (inputLicenseExpiry) {
        inputLicenseExpiry.value = snapshotData.licenseExpiry || '2026-12-31';
        updateLicenseDisplay(inputLicenseExpiry.value);
      }
      if (inputJoinDate) inputJoinDate.value = snapshotData.joinDate || 'October 15, 2019';
      if (inputExperience) inputExperience.value = snapshotData.experience || '10+ Years (Orthodontics & General)';
    }

    const inputs = document.querySelectorAll('.profile-form-grid .form-input');
    inputs.forEach(input => {
      input.setAttribute('disabled', 'disabled');
      input.classList.remove('editing');
    });

    if (uploadOverlay) uploadOverlay.classList.add('d-none');
    if (deleteBadgeBtn) deleteBadgeBtn.classList.add('d-none');
    if (cancelBtn) cancelBtn.classList.add('d-none');
    if (licensePresetGroup) licensePresetGroup.classList.add('d-none');

    if (editBtn) {
      editBtn.innerHTML = '<i class="fa-solid fa-pen text-slate-400"></i> <span>Edit Profile</span>';
      editBtn.classList.remove('btn-save-profile');
    }

    isEditing = false;
    notify('Changes Discarded', 'Profile modifications were cancelled.', 'info');
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', function (e) {
      e.preventDefault();
      cancelEditing();
    });
  }

  // 5. Edit Profile & Save Profile Handler
  if (editBtn) {
    editBtn.addEventListener('click', async function () {
      const inputs = document.querySelectorAll('.profile-form-grid .form-input');

      if (!isEditing) {
        // --- ENTER EDIT MODE ---
        isEditing = true;

        snapshotData = {
          fullName: inputFullName ? inputFullName.value : '',
          age: inputAge ? inputAge.value : '',
          email: inputEmail ? inputEmail.value : '',
          phone: inputPhone ? inputPhone.value : '',
          license: inputLicense ? inputLicense.value : '',
          licenseExpiry: inputLicenseExpiry ? inputLicenseExpiry.value : '2026-12-31',
          joinDate: inputJoinDate ? inputJoinDate.value : '',
          experience: inputExperience ? inputExperience.value : '',
          displayName: profileNameEl ? profileNameEl.textContent : ''
        };

        pendingAvatar = null;

        inputs.forEach(input => {
          input.removeAttribute('disabled');
          input.classList.add('editing');
        });

        if (uploadOverlay) uploadOverlay.classList.remove('d-none');
        if (deleteBadgeBtn) deleteBadgeBtn.classList.remove('d-none');
        if (cancelBtn) cancelBtn.classList.remove('d-none');
        if (licensePresetGroup) licensePresetGroup.classList.remove('d-none');

        editBtn.innerHTML = '<i class="fa-solid fa-floppy-disk text-white"></i> <span>Save Changes</span>';
        editBtn.classList.add('btn-save-profile');

        if (inputFullName) {
          inputFullName.focus();
          inputFullName.select();
        }

      } else {
        // --- COMMIT CHANGES TO MYSQL (PUT /dentist/profile) ---
        const fullNameVal = inputFullName ? inputFullName.value.trim() : '';
        const emailVal = inputEmail ? inputEmail.value.trim() : '';
        const phoneVal = inputPhone ? inputPhone.value.trim() : '';

        if (!fullNameVal) {
          notify('Missing Name', 'Please enter your full name.', 'error');
          return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailVal || !emailRegex.test(emailVal)) {
          notify('Invalid Email', 'Please provide a valid email address.', 'error');
          if (inputEmail) inputEmail.focus();
          return;
        }

        const phoneRegex = /^(\+?60|0)[0-9\s-]{8,14}$/;
        if (!phoneVal || !phoneRegex.test(phoneVal)) {
          notify('Invalid Phone', 'Please provide a valid Malaysian phone number (e.g. +60 12-345 6789).', 'error');
          if (inputPhone) inputPhone.focus();
          return;
        }

        const payload = {
          full_name: fullNameVal,
          age: inputAge ? inputAge.value.trim() : '',
          email: emailVal,
          phone: phoneVal,
          license_number: inputLicense ? inputLicense.value.trim() : '',
          join_date: inputJoinDate && inputJoinDate.value ? inputJoinDate.value : null,
          experience: inputExperience ? inputExperience.value.trim() : '',
        };
        if (pendingAvatar === 'default') {
          payload.remove_photo = true;
        } else if (typeof pendingAvatar === 'string' && pendingAvatar.startsWith('data:image/')) {
          payload.photo_data = pendingAvatar;
        }

        try {
          const res = await fetch(`${getBaseUrl()}/dentist/profile`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'X-CSRF-TOKEN': getCsrfToken()
            },
            body: JSON.stringify(payload)
          });
          const resData = await res.json().catch(() => ({}));
          if (!res.ok || !resData.success) {
            const errMsg = (resData.errors && Object.values(resData.errors).flat()[0]) || resData.message || 'Failed to update profile.';
            notify('Update Failed', errMsg, 'error');
            return;
          }

          if (window.SERVER_DATA && resData.dentist) {
            window.SERVER_DATA.dentist = resData.dentist;
          }
          if (profileNameEl) profileNameEl.textContent = fullNameVal;
          pendingAvatar = null;
          if (imageUpload) imageUpload.value = '';

          inputs.forEach(input => {
            input.setAttribute('disabled', 'disabled');
            input.classList.remove('editing');
          });

          if (uploadOverlay) uploadOverlay.classList.add('d-none');
          if (deleteBadgeBtn) deleteBadgeBtn.classList.add('d-none');
          if (cancelBtn) cancelBtn.classList.add('d-none');
          if (licensePresetGroup) licensePresetGroup.classList.add('d-none');

          updateLicenseDisplay(inputLicenseExpiry ? inputLicenseExpiry.value : '2026-12-31');

          editBtn.innerHTML = '<i class="fa-solid fa-pen text-slate-400"></i> <span>Edit Profile</span>';
          editBtn.classList.remove('btn-save-profile');

          isEditing = false;
          notify('Profile Saved', 'Profile updated successfully!', 'success');
        } catch (err) {
          notify('Network Error', 'Failed to save profile changes to MySQL.', 'error');
        }
      }
    });
  }

  // 6. Dentist Self-Service APC Renewal Modal Logic
  const renewModalEl = document.getElementById('renewLicenseModal');
  const btnOpenRenewApcModal = document.getElementById('btnOpenRenewApcModal');
  const btnCloseRenewModal = document.getElementById('btnCloseRenewModal');
  const btnCancelRenewModal = document.getElementById('btnCancelRenewModal');
  const btnConfirmRenewLicense = document.getElementById('btnConfirmRenewLicense');

  const renewModalAvatar = document.getElementById('renewModalAvatar');
  const renewModalDocName = document.getElementById('renewModalDocName');
  const renewModalDocRole = document.getElementById('renewModalDocRole');
  const renewModalDocMdc = document.getElementById('renewModalDocMdc');

  const renewCurrentExpiry = document.getElementById('renewCurrentExpiry');
  const renewCurrentCountdown = document.getElementById('renewCurrentCountdown');
  const renewNewExpiry = document.getElementById('renewNewExpiry');
  const renewNewCountdown = document.getElementById('renewNewCountdown');

  const renewTermSelect = document.getElementById('renewTermSelect');
  const renewCustomDateGroup = document.getElementById('renewCustomDateGroup');
  const renewCustomExpiryInput = document.getElementById('renewCustomExpiryInput');

  function toISODate(d) {
    if (!d) return '';
    const date = new Date(d);
    if (isNaN(date.getTime())) return '';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDateShort(dateStr) {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function getCountdownInfo(dateStr) {
    if (!dateStr) return { countdown: 'N/A', status: 'valid', textClass: 'text-slate-500' };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) {
      return { countdown: `Expired ${Math.abs(diffDays)}d ago`, status: 'expired', textClass: 'text-red-600 font-bold' };
    } else if (diffDays <= 30) {
      return { countdown: `${diffDays} days remaining (Expiring Soon)`, status: 'warning', textClass: 'text-amber-600 font-bold' };
    } else {
      const months = Math.floor(diffDays / 30.4);
      return { countdown: `${diffDays}d (${months}m) left (Active)`, status: 'valid', textClass: 'text-teal-600 font-semibold' };
    }
  }

  function calculateRenewalTarget(currentExpiry, term) {
    const today = new Date();
    const currExp = currentExpiry ? new Date(currentExpiry) : today;
    const baseYear = !isNaN(currExp.getTime()) ? currExp.getFullYear() : today.getFullYear();

    let targetDate = '';
    if (term === 'annual_eoy') {
      const targetYear = baseYear >= today.getFullYear() ? baseYear + 1 : today.getFullYear();
      targetDate = `${targetYear}-12-31`;
    } else if (term === 'plus_1_year') {
      const expD = !isNaN(currExp.getTime()) ? new Date(currExp) : new Date(today);
      expD.setFullYear(expD.getFullYear() + 1);
      targetDate = toISODate(expD);
    } else if (term === 'plus_6_months') {
      const expD = !isNaN(currExp.getTime()) ? new Date(currExp) : new Date(today);
      expD.setMonth(expD.getMonth() + 6);
      targetDate = toISODate(expD);
    } else if (term === 'custom') {
      targetDate = renewCustomExpiryInput ? renewCustomExpiryInput.value : '';
    }
    return targetDate;
  }

  function updateApcModalPreview() {
    const currentExp = inputLicenseExpiry ? inputLicenseExpiry.value : '2026-12-31';
    const term = renewTermSelect ? renewTermSelect.value : 'annual_eoy';

    if (term === 'custom') {
      if (renewCustomDateGroup) {
        renewCustomDateGroup.classList.remove('hidden');
        renewCustomDateGroup.style.display = 'block';
      }
    } else {
      if (renewCustomDateGroup) {
        renewCustomDateGroup.classList.add('hidden');
        renewCustomDateGroup.style.display = 'none';
      }
    }

    const currentInfo = getCountdownInfo(currentExp);
    if (renewCurrentExpiry) renewCurrentExpiry.textContent = formatDateShort(currentExp);
    if (renewCurrentCountdown) {
      renewCurrentCountdown.textContent = currentInfo.countdown;
      renewCurrentCountdown.className = `text-xs font-semibold mt-0.5 ${currentInfo.textClass}`;
    }

    const targetDate = calculateRenewalTarget(currentExp, term);
    if (targetDate) {
      const targetInfo = getCountdownInfo(targetDate);
      if (renewNewExpiry) renewNewExpiry.textContent = formatDateShort(targetDate);
      if (renewNewCountdown) {
        renewNewCountdown.textContent = targetInfo.countdown;
        renewNewCountdown.className = `text-xs font-semibold mt-0.5 ${targetInfo.textClass}`;
      }
    } else {
      if (renewNewExpiry) renewNewExpiry.textContent = 'Select Date';
      if (renewNewCountdown) renewNewCountdown.textContent = 'Pending selection';
    }
  }

  function openRenewModal() {
    const modalEl = document.getElementById('renewLicenseModal') || renewModalEl;
    if (!modalEl) return;
    const currentExp = (inputLicenseExpiry && inputLicenseExpiry.value) ? inputLicenseExpiry.value : '2026-12-31';

    if (renewModalAvatar && profileImage) {
      renewModalAvatar.src = profileImage.src;
    }
    if (renewModalDocName && profileNameEl) {
      renewModalDocName.textContent = profileNameEl.textContent;
    }
    if (renewModalDocRole && profileRoleEl) {
      renewModalDocRole.textContent = `${profileRoleEl.textContent} • Room 2`;
    }
    if (renewModalDocMdc && inputLicense) {
      renewModalDocMdc.textContent = inputLicense.value || 'MDC-2018-4921';
    }

    if (renewTermSelect) renewTermSelect.value = 'annual_eoy';
    if (renewCustomDateGroup) {
      renewCustomDateGroup.classList.add('hidden');
      renewCustomDateGroup.style.display = 'none';
    }

    updateApcModalPreview();
    modalEl.classList.remove('hidden');
    modalEl.style.display = 'flex';
  }

  function closeRenewModal() {
    const modalEl = document.getElementById('renewLicenseModal') || renewModalEl;
    if (!modalEl) return;
    modalEl.classList.add('hidden');
    modalEl.style.display = 'none';
  }

  window.openRenewModal = openRenewModal;
  window.closeRenewModal = closeRenewModal;

  if (btnOpenRenewApcModal) {
    btnOpenRenewApcModal.addEventListener('click', openRenewModal);
  }
  if (btnCloseRenewModal) {
    btnCloseRenewModal.addEventListener('click', closeRenewModal);
  }
  if (btnCancelRenewModal) {
    btnCancelRenewModal.addEventListener('click', closeRenewModal);
  }
  if (renewTermSelect) {
    renewTermSelect.addEventListener('change', updateApcModalPreview);
  }
  if (renewCustomExpiryInput) {
    renewCustomExpiryInput.addEventListener('input', updateApcModalPreview);
  }

  if (btnConfirmRenewLicense) {
    btnConfirmRenewLicense.addEventListener('click', async function () {
      const currentExp = inputLicenseExpiry ? inputLicenseExpiry.value : '2026-12-31';
      const term = renewTermSelect ? renewTermSelect.value : 'annual_eoy';
      const targetExpiry = calculateRenewalTarget(currentExp, term);

      if (!targetExpiry) {
        notify('Date Required', 'Please select a valid renewed expiry date.', 'error');
        return;
      }

      const todayISO = new Date().toISOString().split('T')[0];
      if (targetExpiry <= todayISO) {
        notify('Invalid Date', 'APC renewal date must be a future date.', 'error');
        return;
      }

      btnConfirmRenewLicense.disabled = true;
      btnConfirmRenewLicense.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-sm"></i> Renewing...';

      try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
        const origin = window.location.origin;
        const path = window.location.pathname;
        const baseUrl = origin + (path.match(/^.*?\/public(?=\/|$)/) || [''])[0];

        const response = await fetch(baseUrl + '/dentist/renew-apc', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': csrfToken
          },
          body: JSON.stringify({
            apc_expiry_date: targetExpiry,
            license_number: inputLicense ? inputLicense.value : 'MDC-2018-4921'
          })
        });

        const resData = await response.json().catch(() => ({}));
        console.log('Renewal response:', resData);

        if (!response.ok || !resData.success) {
          const errMsg = (resData.errors && Object.values(resData.errors).flat()[0]) || resData.message || 'Unable to renew APC license. Please try again.';
          notify('Renewal Failed', errMsg, 'error');
          return;
        }

        if (inputLicenseExpiry) {
          inputLicenseExpiry.value = targetExpiry;
        }

        try {
          const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
          const data = raw ? JSON.parse(raw) : {};
          data.licenseExpiry = targetExpiry;
          localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
          console.warn('LocalStorage error:', e);
        }

        updateLicenseDisplay(targetExpiry);
        closeRenewModal();
        notify('APC License Renewed', `Your certificate has been renewed until ${formatDateShort(targetExpiry)}.`, 'success');

      } catch (err) {
        console.error('Renewal API error:', err);
        notify('Renewal Failed', 'Network or server error while renewing APC license. Please try again.', 'error');
      } finally {
        btnConfirmRenewLicense.disabled = false;
        btnConfirmRenewLicense.innerHTML = '<i class="bi bi-check2-circle text-sm"></i> Confirm & Renew License';
      }
    });
  }
});
