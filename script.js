/* ================================================================
   SaathiCRM - Application Engine
   India-based CRM · LocalStorage · Charts · CRUD
   ================================================================ */

const CRMApp = (() => {
  const STORAGE_KEY = 'saathi_crm_customers';
  const ACTIVITY_KEY = 'saathi_crm_activity';
  const THEME_KEY = 'saathi_crm_theme';
  const NOTES_KEY = 'saathi_crm_notes';
  const FOLLOWUPS_KEY = 'saathi_crm_followups';
  const NOTIF_KEY = 'saathi_crm_notifications';
  const PER_PAGE = 8;

  let customers = [];
  let activities = [];
  let notes = {};
  let followups = {};
  let notifications = [];
  let currentPage = 1;
  let editingId = null;
  let deletingId = null;
  let viewingId = null;
  let currentProfileId = null;
  let chartInstances = {};

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  /* ============ INIT ============ */
  function init() {
    loadData();
    applyTheme();
    bindNavigation();
    bindSidebar();
    bindThemeToggle();
    bindGlobalSearch();
    bindKeyboardShortcuts();
    bindCustomerForm();
    bindDeleteModal();
    bindViewModal();
    bindFollowupModal();
    bindTableControls();
    bindSettings();
    bindProfileActions();
    bindNotifications();
    renderAll();
    setTopbarDate();
    updateNotifBadge();

    const addBtn = $('#dashboardAddBtn');
    if (addBtn) addBtn.addEventListener('click', openAddModal);

    createSampleDataIfEmpty();
  }

  /* ============ LOCAL STORAGE ============ */
  function loadData() {
    try {
      customers = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      activities = JSON.parse(localStorage.getItem(ACTIVITY_KEY)) || [];
      notes = JSON.parse(localStorage.getItem(NOTES_KEY)) || {};
      followups = JSON.parse(localStorage.getItem(FOLLOWUPS_KEY)) || {};
      notifications = JSON.parse(localStorage.getItem(NOTIF_KEY)) || [];
    } catch (e) {
      customers = [];
      activities = [];
      notes = {};
      followups = {};
      notifications = [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activities));
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    localStorage.setItem(FOLLOWUPS_KEY, JSON.stringify(followups));
    localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications));
  }

  /* ============ SAMPLE DATA (INDIAN) ============ */
  function createSampleDataIfEmpty() {
    if (customers.length > 0) return;

    const companies = [
      'Tata Consultancy Services', 'Infosys', 'Wipro', 'HCL Technologies', 'Reliance Industries',
      'Bharti Airtel', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'L&T Infotech',
      'Mahindra Group', 'Godrej Industries', 'Bajaj Auto', 'Sun Pharma', 'Dr. Reddy\'s',
      'Zomato', 'Paytm', 'Flipkart', 'Nykaa', 'Ola Cabs',
      'Freshworks', 'Razorpay', 'Zerodha', 'PhonePe', 'BYJU\'S',
      'Tech Mahindra', 'Mindtree', 'Mphasis', 'Persistent Systems', 'Cognizant India'
    ];

    const firstNames = [
      'Aarav','Vivaan','Aditya','Vihaan','Arjun','Sai','Reyansh','Krishna','Ishaan','Shaurya',
      'Atharv','Advik','Pranav','Advaith','Aarush','Vihaan','Reyaansh','Dhruv','Kabir','Arnav',
      'Priya','Ananya','Diya','Myra','Sara','Aisha','Kavya','Anvi','Pari','Nisha',
      'Rahul','Rohit','Amit','Suresh','Vikram','Sanjay','Manoj','Nitin','Deepak','Ashish',
      'Neha','Pooja','Meera','Shreya','Kriti','Nandini','Divya','Ritu','Swati','Simran',
      'Raj','Vijay','Ajay','Sanjay','Manish','Tarun','Varun','Gaurav','Nikhil','Pankaj',
      'Sunita','Geeta','Suman','Alka','Rekha','Sudha','Usha','Kavita','Jyoti','Manisha'
    ];

    const lastNames = [
      'Sharma','Verma','Gupta','Singh','Kumar','Mishra','Tiwari','Pandey','Jha','Reddy',
      'Nair','Iyer','Rao','Menon','Pillai','Mukherjee','Banerjee','Das','Ghosh','Sen',
      'Patel','Shah','Mehta','Joshi','Trivedi','Chauhan','Rathore','Solanki','Gohil','Vyas',
      'Pandit','Kulkarni','Desai','Bhat','Kamath','Hegde','Pai','Shetty','Naik','Kodikal',
      'Yadav','Thakur','Choudhary','Maurya','Srivastava','Chaturvedi','Dubey','Pandey','Saxena','Bhatt'
    ];

    const statuses = ['Active', 'Inactive', 'Lead', 'Prospect'];

    for (let i = 1; i <= 30; i++) {
      const fn = firstNames[Math.floor(Math.random() * firstNames.length)];
      const ln = lastNames[Math.floor(Math.random() * lastNames.length)];
      const comp = companies[Math.floor(Math.random() * companies.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const revenue = Math.floor(Math.random() * 2500000) + 15000;
      const daysAgo = Math.floor(Math.random() * 45);
      const followDays = Math.floor(Math.random() * 21) + 1;
      const lc = new Date(Date.now() - daysAgo * 864e5).toISOString().split('T')[0];
      const nf = new Date(Date.now() + followDays * 864e5).toISOString().split('T')[0];
      const mobile = `+91 ${['70','80','90','60','91','81','71','98','97','96'][Math.floor(Math.random()*10)]} ${String(Math.floor(Math.random()*9e5)+1e5)} ${String(Math.floor(Math.random()*9e3)+1e3)}`;

      customers.push({
        id: i,
        firstName: fn,
        lastName: ln,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}@${comp.toLowerCase().replace(/[^a-z]/g,'').slice(0,12)}.in`,
        phone: mobile,
        company: comp,
        status,
        revenue,
        lastContact: lc,
        nextFollowup: nf,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 120) * 864e5).toISOString()
      });
    }

    save();
    renderAll();
    addNotification('System loaded with 30 sample Indian customers.', 'fa-database');
    showToast('Loaded 30 sample customers', 'info');
  }

  /* ============ NAVIGATION ============ */
  function bindNavigation() {
    $$('.nav-item').forEach(item => {
      item.addEventListener('click', () => navigateTo(item.dataset.section));
    });
  }

  function navigateTo(section) {
    $$('.nav-item').forEach(n => n.classList.remove('active'));
    const nav = $(`.nav-item[data-section="${section}"]`);
    if (nav) nav.classList.add('active');

    $$('.content-section').forEach(s => s.classList.remove('active'));
    const target = $(`#section-${section}`);
    if (target) target.classList.add('active');

    const names = { dashboard: 'Dashboard', customers: 'Customers', analytics: 'Analytics', profile: 'Customer Profile', settings: 'Settings' };
    $('#breadcrumb').innerHTML = `<span>${names[section] || 'Dashboard'}</span>`;

    closeSidebar();
    if (section === 'analytics') renderAnalyticsCharts();
    if (section === 'dashboard') renderDashboardCharts();
    if (section === 'customers') renderCustomerTable();
  }

  /* ============ SIDEBAR ============ */
  function bindSidebar() {
    $('#hamburger').addEventListener('click', toggleSidebar);
    $('#sidebarClose').addEventListener('click', closeSidebar);
    $('#sidebarOverlay').addEventListener('click', closeSidebar);
  }

  function toggleSidebar() {
    $('#sidebar').classList.toggle('open');
    $('#sidebarOverlay').classList.toggle('show');
  }

  function closeSidebar() {
    $('#sidebar').classList.remove('open');
    $('#sidebarOverlay').classList.remove('show');
  }

  /* ============ THEME ============ */
  function bindThemeToggle() {
    $('#themeToggle').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      setTheme(next);
    });
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    const icon = $('#themeToggle i');
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    const toggle = $('#darkModeToggle');
    if (toggle) toggle.checked = theme === 'dark';
    const active = $('.content-section.active');
    if (active) {
      if (active.id === 'section-dashboard') renderDashboardCharts();
      if (active.id === 'section-analytics') renderAnalyticsCharts();
    }
  }

  function applyTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    const icon = $('#themeToggle i');
    if (icon) icon.className = saved === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    const toggle = $('#darkModeToggle');
    if (toggle) toggle.checked = saved === 'dark';
  }

  /* ============ KEYBOARD SHORTCUTS ============ */
  function bindKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        navigateTo('customers');
        setTimeout(() => { if ($('#tableSearch')) $('#tableSearch').focus(); }, 100);
      }
      if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
      }
      if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        openAddModal();
      }
      if (e.key === 'Escape') {
        $$('.modal-overlay.show').forEach(m => {
          m.classList.remove('show');
          setTimeout(() => { m.style.display = 'none'; }, 250);
        });
        document.body.style.overflow = '';
        const np = $('#notifPanel');
        if (np) np.classList.remove('show');
      }
    });
  }

  /* ============ GLOBAL SEARCH ============ */
  function bindGlobalSearch() {
    const input = $('#globalSearch');
    let debounce;
    input.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        const val = input.value.trim().toLowerCase();
        if (val) {
          navigateTo('customers');
          $('#tableSearch').value = val;
          renderCustomerTable();
        }
      }, 300);
    });
  }

  /* ============ DATE ============ */
  function setTopbarDate() {
    const el = $('#topbarDate');
    if (el) {
      const now = new Date();
      el.textContent = now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    }
  }

  /* ============ RENDER ALL ============ */
  function renderAll() {
    renderDashboard();
    renderCustomerTable();
    renderDashboardCharts();
    const badge = $('#navCustomerCount');
    if (badge) badge.textContent = customers.length;
  }

  /* ============ DASHBOARD ============ */
  function renderDashboard() {
    const total = customers.length;
    const active = customers.filter(c => c.status === 'Active').length;
    const leads = customers.filter(c => c.status === 'Lead').length;
    const revenue = customers.reduce((s, c) => s + (parseFloat(c.revenue) || 0), 0);
    const today = new Date().toISOString().split('T')[0];
    const followupsDue = customers.filter(c => c.nextFollowup && c.nextFollowup <= today).length;
    const satisfaction = total > 0 ? Math.round((active / total) * 100) : 0;

    animateCounter($('#statTotalCustomers'), total);
    animateCounter($('#statActiveCustomers'), active);
    animateCounter($('#statNewLeads'), leads);
    $('#statRevenue').textContent = formatINR(revenue);
    $('#statFollowups').textContent = followupsDue;
    $('#statSatisfaction').textContent = satisfaction + '%';

    const badge = $('#navCustomerCount');
    if (badge) badge.textContent = total;

    renderActivities();
  }

  function animateCounter(el, target) {
    const current = parseInt(el.textContent.replace(/[^0-9]/g, '')) || 0;
    if (current === target) { el.textContent = target; return; }
    const duration = 600;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(current + (target - current) * eased);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function renderActivities() {
    const list = $('#activityList');
    const countEl = $('#activityCount');
    if (countEl) countEl.textContent = `${activities.length} events`;
    if (activities.length === 0) {
      list.innerHTML = '<p class="empty-state">No recent activity. Add customers to get started!</p>';
      return;
    }
    list.innerHTML = activities.slice(0, 12).map(a => `
      <div class="activity-item">
        <i class="fas ${getActivityIcon(a.type)} ${getActivityClass(a.type)}"></i>
        <span class="activity-text">${a.message}</span>
        <span class="activity-time">${timeAgo(a.timestamp)}</span>
      </div>
    `).join('');
  }

  function getActivityIcon(t) {
    return { add: 'fa-plus', edit: 'fa-pen', delete: 'fa-trash', followup: 'fa-calendar-check' }[t] || 'fa-info';
  }
  function getActivityClass(t) { return `activity-${t}`; }

  function addActivity(type, message) {
    activities.unshift({ type, message, timestamp: new Date().toISOString() });
    if (activities.length > 60) activities = activities.slice(0, 60);
    save();
  }

  /* ============ NOTIFICATIONS ============ */
  function addNotification(message, icon) {
    notifications.unshift({
      message,
      icon: icon || 'fa-info-circle',
      time: new Date().toISOString(),
      read: false
    });
    if (notifications.length > 30) notifications = notifications.slice(0, 30);
    save();
    updateNotifBadge();
  }

  function updateNotifBadge() {
    const unread = notifications.filter(n => !n.read).length;
    const badge = $('#notifBadge');
    if (badge) {
      badge.textContent = unread;
      badge.setAttribute('data-count', unread);
    }
  }

  function bindNotifications() {
    const btn = $('#notifBtn');
    const panel = $('#notifPanel');
    const clearBtn = $('#notifClearBtn');

    if (btn && panel) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.toggle('show');
        renderNotifications();
      });
      document.addEventListener('click', (e) => {
        if (!panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
          panel.classList.remove('show');
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        notifications = [];
        save();
        updateNotifBadge();
        renderNotifications();
      });
    }
  }

  function renderNotifications() {
    const list = $('#notifList');
    if (!list) return;
    if (notifications.length === 0) {
      list.innerHTML = '<div class="notif-empty">No notifications</div>';
      return;
    }
    list.innerHTML = notifications.map(n => `
      <div class="notif-item${n.read ? '' : ' unread'}">
        <i class="fas ${n.icon}"></i>
        <div>
          <div>${n.message}</div>
          <small style="color:var(--text-tertiary);font-size:0.7rem;">${timeAgo(n.time)}</small>
        </div>
      </div>
    `).join('');
    notifications.forEach(n => n.read = true);
    save();
    updateNotifBadge();
  }

  /* ============ CUSTOMER TABLE ============ */
  function getFilteredCustomers() {
    let list = [...customers];

    const search = ($('#tableSearch') || {}).value || '';
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.company || '').toLowerCase().includes(q) ||
        String(c.id).includes(q)
      );
    }

    const sf = ($('#statusFilter') || {}).value || '';
    if (sf) list = list.filter(c => c.status === sf);

    const sv = ($('#sortFilter') || {}).value || 'newest';
    list.sort((a, b) => {
      switch (sv) {
        case 'newest': return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest': return new Date(a.createdAt) - new Date(b.createdAt);
        case 'name-asc': return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
        case 'name-desc': return `${b.firstName} ${b.lastName}`.localeCompare(`${a.firstName} ${a.lastName}`);
        default: return 0;
      }
    });
    return list;
  }

  function renderCustomerTable() {
    const filtered = getFilteredCustomers();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * PER_PAGE;
    const pageItems = filtered.slice(start, start + PER_PAGE);

    const tbody = $('#customerTableBody');
    const empty = $('#emptyTable');

    if (pageItems.length === 0) {
      tbody.innerHTML = '';
      empty.classList.add('show');
      if ($('#customerTable')) $('#customerTable').style.display = 'none';
    } else {
      empty.classList.remove('show');
      if ($('#customerTable')) $('#customerTable').style.display = '';

      tbody.innerHTML = pageItems.map((c, idx) => `
        <tr data-id="${c.id}" style="animation: sectionIn 0.25s var(--ease) ${idx * 0.03}s both;">
          <td class="th-check"><input type="checkbox" class="row-check" value="${c.id}" /></td>
          <td><strong style="color:var(--text-tertiary);">#${c.id}</strong></td>
          <td>
            <div class="customer-cell">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(c.firstName + c.lastName)}" alt="" loading="lazy" />
              <span class="customer-name">${c.firstName} ${c.lastName}</span>
            </div>
          </td>
          <td style="color:var(--text-secondary);">${c.email}</td>
          <td style="font-variant-numeric:tabular-nums;">${c.phone}</td>
          <td>${c.company || '-'}</td>
          <td><span class="status-badge ${c.status}">${c.status}</span></td>
          <td>${formatDate(c.lastContact)}</td>
          <td>${formatDate(c.nextFollowup)}</td>
          <td>
            <div class="actions-cell">
              <button class="btn-icon" title="View" onclick="CRMApp.viewCustomer(${c.id})"><i class="fas fa-eye"></i></button>
              <button class="btn-icon" title="Edit" onclick="CRMApp.editCustomer(${c.id})"><i class="fas fa-pen"></i></button>
              <button class="btn-icon" title="Profile" onclick="CRMApp.viewProfile(${c.id})"><i class="fas fa-user"></i></button>
              <button class="btn-icon danger" title="Delete" onclick="CRMApp.confirmDelete(${c.id})"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    $('#resultCount').textContent = `${filtered.length} customer${filtered.length !== 1 ? 's' : ''}`;
    renderPagination(totalPages);
  }

  function bindTableControls() {
    let debounce;
    $('#tableSearch').addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => { currentPage = 1; renderCustomerTable(); }, 250);
    });
    $('#statusFilter').addEventListener('change', () => { currentPage = 1; renderCustomerTable(); });
    $('#sortFilter').addEventListener('change', () => { currentPage = 1; renderCustomerTable(); });
    $('#selectAll').addEventListener('change', (e) => {
      $$('.row-check').forEach(cb => cb.checked = e.target.checked);
    });
  }

  /* ============ PAGINATION ============ */
  function renderPagination(totalPages) {
    const pag = $('#pagination');
    if (!pag) return;
    if (totalPages <= 1) { pag.innerHTML = ''; return; }

    let html = `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="CRMApp.goToPage(${currentPage - 1})"><i class="fas fa-chevron-left"></i></button>`;

    let startP = Math.max(1, currentPage - 2);
    let endP = Math.min(totalPages, startP + 4);
    if (endP - startP < 4) startP = Math.max(1, endP - 4);

    if (startP > 1) {
      html += `<button class="page-btn" onclick="CRMApp.goToPage(1)">1</button>`;
      if (startP > 2) html += `<span style="padding:0 4px;color:var(--text-tertiary);">...</span>`;
    }

    for (let i = startP; i <= endP; i++) {
      html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="CRMApp.goToPage(${i})">${i}</button>`;
    }

    if (endP < totalPages) {
      if (endP < totalPages - 1) html += `<span style="padding:0 4px;color:var(--text-tertiary);">...</span>`;
      html += `<button class="page-btn" onclick="CRMApp.goToPage(${totalPages})">${totalPages}</button>`;
    }

    html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="CRMApp.goToPage(${currentPage + 1})"><i class="fas fa-chevron-right"></i></button>`;
    pag.innerHTML = html;
  }

  function goToPage(page) {
    currentPage = page;
    renderCustomerTable();
    const table = $('#customerTable');
    if (table) table.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ============ CUSTOMER FORM ============ */
  function bindCustomerForm() {
    $('#addCustomerBtn').addEventListener('click', openAddModal);
    $('#modalClose').addEventListener('click', closeCustomerModal);
    $('#modalCancelBtn').addEventListener('click', closeCustomerModal);
    $('#modalSaveBtn').addEventListener('click', saveCustomer);
    $('#customerModal').addEventListener('click', (e) => {
      if (e.target === $('#customerModal')) closeCustomerModal();
    });
  }

  function openAddModal() {
    editingId = null;
    $('#modalTitle').textContent = 'Add Customer';
    $('#customerForm').reset();
    clearFormErrors();
    openModal('customerModal');
  }

  function editCustomer(id) {
    const c = customers.find(x => x.id === id);
    if (!c) return;
    editingId = id;
    $('#modalTitle').textContent = 'Edit Customer';
    $('#formFirstName').value = c.firstName;
    $('#formLastName').value = c.lastName;
    $('#formEmail').value = c.email;
    $('#formPhone').value = c.phone;
    $('#formCompany').value = c.company || '';
    $('#formStatus').value = c.status;
    $('#formLastContact').value = c.lastContact || '';
    $('#formNextFollowup').value = c.nextFollowup || '';
    $('#formRevenue').value = c.revenue || '';
    clearFormErrors();
    openModal('customerModal');
  }

  function closeCustomerModal() { closeModal('customerModal'); editingId = null; }

  function validateForm() {
    let valid = true;
    clearFormErrors();

    const fn = $('#formFirstName').value.trim();
    const ln = $('#formLastName').value.trim();
    const em = $('#formEmail').value.trim();
    const ph = $('#formPhone').value.trim();
    const st = $('#formStatus').value;

    if (!fn) { showFieldError('FirstName', 'Required'); valid = false; }
    if (!ln) { showFieldError('LastName', 'Required'); valid = false; }
    if (!em) { showFieldError('Email', 'Required'); valid = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { showFieldError('Email', 'Invalid format'); valid = false; }
    else if (customers.find(c => c.email.toLowerCase() === em.toLowerCase() && c.id !== editingId)) { showFieldError('Email', 'Already exists'); valid = false; }
    if (!ph) { showFieldError('Phone', 'Required'); valid = false; }
    if (!st) { showFieldError('Status', 'Required'); valid = false; }
    return valid;
  }

  function showFieldError(field, msg) {
    const el = $(`#error${field}`);
    if (el) el.textContent = msg;
    const inp = $(`#form${field}`);
    if (inp) inp.classList.add('error');
  }

  function clearFormErrors() {
    $$('.form-error').forEach(e => e.textContent = '');
    $$('.form-group input, .form-group select').forEach(e => e.classList.remove('error'));
  }

  function saveCustomer() {
    if (!validateForm()) return;
    const data = {
      firstName: $('#formFirstName').value.trim(),
      lastName: $('#formLastName').value.trim(),
      email: $('#formEmail').value.trim(),
      phone: $('#formPhone').value.trim(),
      company: $('#formCompany').value.trim(),
      status: $('#formStatus').value,
      lastContact: $('#formLastContact').value,
      nextFollowup: $('#formNextFollowup').value,
      revenue: parseFloat($('#formRevenue').value) || 0
    };

    if (editingId) {
      const idx = customers.findIndex(c => c.id === editingId);
      if (idx !== -1) {
        customers[idx] = { ...customers[idx], ...data };
        addActivity('edit', `Updated <strong>${data.firstName} ${data.lastName}</strong> (#${editingId})`);
        addNotification(`Updated ${data.firstName} ${data.lastName}'s record`, 'fa-pen');
        showToast(`${data.firstName} ${data.lastName} updated`, 'success');
      }
    } else {
      const newId = customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1;
      data.id = newId;
      data.createdAt = new Date().toISOString();
      if (!data.lastContact) data.lastContact = new Date().toISOString().split('T')[0];
      customers.push(data);
      addActivity('add', `Added <strong>${data.firstName} ${data.lastName}</strong> (#${newId})`);
      addNotification(`New customer: ${data.firstName} ${data.lastName}`, 'fa-plus');
      showToast(`${data.firstName} ${data.lastName} added`, 'success');
    }
    save();
    closeCustomerModal();
    renderAll();
  }

  /* ============ DELETE ============ */
  function confirmDelete(id) {
    const c = customers.find(x => x.id === id);
    if (!c) return;
    deletingId = id;
    $('#deleteCustomerName').textContent = `${c.firstName} ${c.lastName} (#${c.id})`;
    openModal('deleteModal');
  }

  function bindDeleteModal() {
    $('#deleteModalClose').addEventListener('click', () => closeModal('deleteModal'));
    $('#deleteCancelBtn').addEventListener('click', () => closeModal('deleteModal'));
    $('#deleteConfirmBtn').addEventListener('click', () => {
      if (deletingId === null) return;
      const c = customers.find(x => x.id === deletingId);
      const name = c ? `${c.firstName} ${c.lastName}` : 'Customer';
      customers = customers.filter(x => x.id !== deletingId);
      addActivity('delete', `Deleted <strong>${name}</strong> (#${deletingId})`);
      addNotification(`Deleted ${name}`, 'fa-trash');
      save();
      closeModal('deleteModal');
      showToast(`${name} deleted`, 'warning');
      deletingId = null;
      renderAll();
    });
    $('#deleteModal').addEventListener('click', (e) => {
      if (e.target === $('#deleteModal')) closeModal('deleteModal');
    });
  }

  /* ============ VIEW ============ */
  function viewCustomer(id) {
    const c = customers.find(x => x.id === id);
    if (!c) return;
    viewingId = id;
    const body = $('#viewModalBody');
    body.innerHTML = `
      <div style="text-align:center;margin-bottom:18px;">
        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(c.firstName + c.lastName)}" alt="" style="width:56px;height:56px;border-radius:50%;margin-bottom:8px;border:3px solid var(--accent);box-shadow:0 0 0 3px var(--accent-glow);" />
        <h2 style="margin:0;font-size:1.15rem;font-weight:700;">${c.firstName} ${c.lastName}</h2>
        <span class="status-badge ${c.status}" style="margin-top:6px;">${c.status}</span>
      </div>
      <div class="view-details-grid">
        <div class="view-detail-item"><label>Customer ID</label><span>#${c.id}</span></div>
        <div class="view-detail-item"><label>Email</label><span>${c.email}</span></div>
        <div class="view-detail-item"><label>Phone</label><span>${c.phone}</span></div>
        <div class="view-detail-item"><label>Company</label><span>${c.company || '-'}</span></div>
        <div class="view-detail-item"><label>Revenue</label><span>${formatINR(c.revenue)}</span></div>
        <div class="view-detail-item"><label>Status</label><span>${c.status}</span></div>
        <div class="view-detail-item"><label>Last Contact</label><span>${formatDate(c.lastContact)}</span></div>
        <div class="view-detail-item"><label>Next Follow-up</label><span>${formatDate(c.nextFollowup)}</span></div>
      </div>
    `;
    openModal('viewModal');
  }

  function bindViewModal() {
    $('#viewModalClose').addEventListener('click', () => closeModal('viewModal'));
    $('#viewCloseBtn').addEventListener('click', () => closeModal('viewModal'));
    $('#viewEditBtn').addEventListener('click', () => {
      closeModal('viewModal');
      if (viewingId) editCustomer(viewingId);
    });
    $('#viewModal').addEventListener('click', (e) => {
      if (e.target === $('#viewModal')) closeModal('viewModal');
    });
  }

  /* ============ PROFILE ============ */
  function viewProfile(id) {
    const c = customers.find(x => x.id === id);
    if (!c) return;
    currentProfileId = id;
    navigateTo('profile');
    $('#profilePlaceholder').style.display = 'none';
    $('#profileContainer').style.display = 'block';
    $('#profileSubtitle').textContent = `Viewing profile of ${c.firstName} ${c.lastName}`;
    $('#profileAvatar').src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(c.firstName + c.lastName)}`;
    $('#profileName').textContent = `${c.firstName} ${c.lastName}`;
    $('#profileStatus').textContent = c.status;
    $('#profileStatus').className = `status-badge ${c.status}`;
    $('#profileEmail').textContent = c.email;
    $('#profilePhone').textContent = c.phone;
    $('#profileCompany').textContent = c.company || '-';
    $('#profileId').textContent = `#${c.id}`;
    $('#profileLastContact').textContent = formatDate(c.lastContact);
    $('#profileNextFollowup').textContent = formatDate(c.nextFollowup);

    renderProfilePurchases(c);
    renderProfileInteractions(c);
    renderProfileNotes(c);
    renderProfileFollowups(c);
  }

  function renderProfilePurchases(c) {
    const list = $('#profilePurchases');
    if (!c.purchases) {
      c.purchases = [];
      const items = ['Enterprise License', 'Cloud Hosting Annual', 'Support Package', 'Training Workshop', 'API Integration', 'Custom Development', 'Annual Maintenance'];
      const count = Math.floor(Math.random() * 4) + 2;
      for (let i = 0; i < count; i++) {
        c.purchases.push({
          item: items[Math.floor(Math.random() * items.length)],
          amount: Math.floor(Math.random() * 500000) + 5000,
          date: new Date(Date.now() - Math.floor(Math.random() * 180) * 864e5).toISOString().split('T')[0]
        });
      }
      save();
    }
    if (c.purchases.length === 0) {
      list.innerHTML = '<p class="empty-state">No purchases recorded.</p>';
      return;
    }
    list.innerHTML = c.purchases.sort((a, b) => new Date(b.date) - new Date(a.date)).map(p => `
      <div class="purchase-item">
        <div><strong>${p.item}</strong><br/><small style="color:var(--text-tertiary);">${formatDate(p.date)}</small></div>
        <span class="amount">${formatINR(p.amount)}</span>
      </div>
    `).join('');
  }

  function renderProfileInteractions(c) {
    const list = $('#profileInteractions');
    const types = ['Email Sent', 'Phone Call', 'Meeting Scheduled', 'Support Ticket', 'Invoice Sent', 'Site Visit', 'Demo Completed'];
    if (!c.interactions) {
      c.interactions = [];
      const count = Math.floor(Math.random() * 5) + 2;
      for (let i = 0; i < count; i++) {
        c.interactions.push({
          type: types[Math.floor(Math.random() * types.length)],
          date: new Date(Date.now() - Math.floor(Math.random() * 90) * 864e5).toISOString().split('T')[0]
        });
      }
      save();
    }
    if (c.interactions.length === 0) {
      list.innerHTML = '<p class="empty-state">No interactions recorded.</p>';
      return;
    }
    list.innerHTML = c.interactions.sort((a, b) => new Date(b.date) - new Date(a.date)).map(i => `
      <div class="interaction-item">
        <strong>${i.type}</strong>
        <span class="date">${formatDate(i.date)}</span>
      </div>
    `).join('');
  }

  function renderProfileNotes(c) {
    const area = $('#profileNotes');
    const cid = String(c.id);
    const cn = notes[cid] || [];
    if (cn.length === 0) {
      area.innerHTML = '<p class="empty-state">No notes yet.</p>';
      return;
    }
    area.innerHTML = cn.map(n => `
      <div style="padding:8px 10px;background:var(--bg-tertiary);border-radius:var(--r-sm);margin-bottom:5px;font-size:0.82rem;border-left:2px solid var(--accent);">
        <span style="color:var(--text-tertiary);font-size:0.7rem;display:block;margin-bottom:3px;">${formatDate(n.date)}</span>
        ${n.text}
      </div>
    `).join('');
  }

  function renderProfileFollowups(c) {
    const list = $('#profileFollowups');
    const cid = String(c.id);
    const cf = followups[cid] || [];
    if (cf.length === 0) {
      list.innerHTML = '<p class="empty-state">No follow-up reminders.</p>';
      return;
    }
    list.innerHTML = cf.sort((a, b) => new Date(b.date) - new Date(a.date)).map(f => `
      <div class="followup-item">
        <div><strong>${formatDate(f.date)}</strong><br/><small style="color:var(--text-tertiary);">${f.note || 'No details'}</small></div>
      </div>
    `).join('');
  }

  function bindProfileActions() {
    $('#addNoteBtn').addEventListener('click', () => {
      if (!currentProfileId) return;
      const text = $('#newNoteText').value.trim();
      if (!text) return;
      const cid = String(currentProfileId);
      if (!notes[cid]) notes[cid] = [];
      notes[cid].unshift({ text, date: new Date().toISOString() });
      save();
      $('#newNoteText').value = '';
      const c = customers.find(x => x.id === currentProfileId);
      if (c) renderProfileNotes(c);
      showToast('Note added', 'success');
    });

    $('#profileEditBtn').addEventListener('click', () => {
      if (currentProfileId) editCustomer(currentProfileId);
    });

    $('#profileFollowupBtn').addEventListener('click', () => {
      if (!currentProfileId) return;
      $('#followupCustomerId').value = currentProfileId;
      $('#followupDate').value = '';
      $('#followupNote').value = '';
      openModal('followupModal');
    });
  }

  /* ============ FOLLOWUP MODAL ============ */
  function bindFollowupModal() {
    $('#followupModalClose').addEventListener('click', () => closeModal('followupModal'));
    $('#followupCancelBtn').addEventListener('click', () => closeModal('followupModal'));
    $('#followupSaveBtn').addEventListener('click', () => {
      const cid = $('#followupCustomerId').value;
      const date = $('#followupDate').value;
      const note = $('#followupNote').value.trim();
      if (!date) { showToast('Select a date', 'error'); return; }
      if (!followups[cid]) followups[cid] = [];
      followups[cid].unshift({ date, note });
      save();

      const c = customers.find(x => x.id === parseInt(cid));
      if (c) {
        c.nextFollowup = date;
        save();
        renderProfileFollowups(c);
        addNotification(`Follow-up scheduled for ${c.firstName} ${c.lastName}`, 'fa-calendar-check');
      }

      addActivity('followup', `Scheduled follow-up for <strong>${c ? c.firstName + ' ' + c.lastName : 'customer'}</strong>`);
      closeModal('followupModal');
      showToast('Follow-up scheduled', 'success');
    });
    $('#followupModal').addEventListener('click', (e) => {
      if (e.target === $('#followupModal')) closeModal('followupModal');
    });
  }

  /* ============ SETTINGS ============ */
  function bindSettings() {
    const toggle = $('#darkModeToggle');
    toggle.checked = document.documentElement.getAttribute('data-theme') === 'dark';
    toggle.addEventListener('change', (e) => setTheme(e.target.checked ? 'dark' : 'light'));

    $('#exportDataBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ customers, notes, followups, activities }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `saathi_crm_export_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Data exported', 'success');
    });

    $('#importDataBtn').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ACTIVITY_KEY);
      localStorage.removeItem(NOTES_KEY);
      localStorage.removeItem(FOLLOWUPS_KEY);
      localStorage.removeItem(NOTIF_KEY);
      customers = []; activities = []; notes = {}; followups = {}; notifications = [];
      loadData();
      createSampleDataIfEmpty();
    });

    $('#clearDataBtn').addEventListener('click', () => {
      if (confirm('Delete all data? This is permanent.')) {
        customers = []; activities = []; notes = {}; followups = {}; notifications = [];
        save();
        renderAll();
        showToast('All data cleared', 'warning');
      }
    });
  }

  /* ============ CHARTS ============ */
  function getChartDefaults() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      text: dark ? '#8b90ad' : '#5c6178',
      grid: dark ? '#1e2340' : '#e4e7f0',
      bg: dark ? '#151827' : '#ffffff'
    };
  }

  function destroyChart(id) {
    if (chartInstances[id]) { chartInstances[id].destroy(); delete chartInstances[id]; }
  }

  function chartOpts(d, extra) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, ...extra },
      scales: {
        x: { grid: { display: false }, ticks: { color: d.text, font: { family: 'Inter', size: 11 } } },
        y: { grid: { color: d.grid }, ticks: { color: d.text, font: { family: 'Inter', size: 11 } } }
      }
    };
  }

  function renderDashboardCharts() {
    const d = getChartDefaults();
    const months = ['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'];
    const currentMonth = (new Date().getMonth() + 9) % 12;

    destroyChart('dashRevenue');
    const revCtx = document.getElementById('dashRevenueChart');
    if (revCtx) {
      const visibleMonths = months.slice(0, currentMonth + 1);
      const revData = visibleMonths.map(() => Math.floor(Math.random() * 400000) + 50000);
      chartInstances['dashRevenue'] = new Chart(revCtx, {
        type: 'bar',
        data: {
          labels: visibleMonths,
          datasets: [{
            label: 'Revenue',
            data: revData,
            backgroundColor: 'rgba(67, 97, 238, 0.75)',
            borderRadius: 5,
            borderSkipped: false,
            barPercentage: 0.6
          }]
        },
        options: chartOpts(d)
      });
    }

    destroyChart('dashDistribution');
    const distCtx = document.getElementById('dashDistributionChart');
    if (distCtx) {
      const sc = {};
      customers.forEach(c => { sc[c.status] = (sc[c.status] || 0) + 1; });
      chartInstances['dashDistribution'] = new Chart(distCtx, {
        type: 'doughnut',
        data: {
          labels: Object.keys(sc),
          datasets: [{
            data: Object.values(sc),
            backgroundColor: ['#10b981', '#ef4444', '#f59e0b', '#06b6d4'],
            borderWidth: 0,
            borderRadius: 3,
            spacing: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: { legend: { position: 'bottom', labels: { color: d.text, padding: 14, font: { family: 'Inter', size: 11 } } } }
        }
      });
    }
  }

  function renderAnalyticsCharts() {
    const d = getChartDefaults();
    const months = ['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'];

    destroyChart('customerGrowth');
    const cgCtx = document.getElementById('customerGrowthChart');
    if (cgCtx) {
      let cum = Math.floor(Math.random() * 10) + 5;
      const data = months.map(() => { cum += Math.floor(Math.random() * 6) + 1; return cum; });
      chartInstances['customerGrowth'] = new Chart(cgCtx, {
        type: 'line',
        data: {
          labels: months,
          datasets: [{
            label: 'Customers',
            data,
            borderColor: '#4361ee',
            backgroundColor: 'rgba(67,97,238,0.08)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#4361ee',
            pointRadius: 3,
            pointHoverRadius: 6,
            borderWidth: 2.5
          }]
        },
        options: chartOpts(d)
      });
    }

    destroyChart('revenueAnalytics');
    const raCtx = document.getElementById('revenueAnalyticsChart');
    if (raCtx) {
      chartInstances['revenueAnalytics'] = new Chart(raCtx, {
        type: 'line',
        data: {
          labels: months,
          datasets: [
            {
              label: 'Revenue',
              data: months.map(() => Math.floor(Math.random() * 600000) + 100000),
              borderColor: '#10b981',
              backgroundColor: 'rgba(16,185,129,0.08)',
              fill: true, tension: 0.4, pointRadius: 3, borderWidth: 2.5
            },
            {
              label: 'Expenses',
              data: months.map(() => Math.floor(Math.random() * 300000) + 40000),
              borderColor: '#ef4444',
              backgroundColor: 'rgba(239,68,68,0.08)',
              fill: true, tension: 0.4, pointRadius: 3, borderWidth: 2.5
            }
          ]
        },
        options: chartOpts(d, { legend: { display: true, position: 'bottom', labels: { color: d.text, padding: 14, font: { family: 'Inter', size: 11 } } } })
      });
    }

    destroyChart('leadConversion');
    const lcCtx = document.getElementById('leadConversionChart');
    if (lcCtx) {
      const leads = customers.filter(c => c.status === 'Lead').length;
      const prospects = customers.filter(c => c.status === 'Prospect').length;
      const active = customers.filter(c => c.status === 'Active').length;
      chartInstances['leadConversion'] = new Chart(lcCtx, {
        type: 'bar',
        data: {
          labels: ['Leads', 'Prospects', 'Converted'],
          datasets: [{ data: [leads, prospects, active], backgroundColor: ['#f59e0b', '#06b6d4', '#10b981'], borderRadius: 6, barPercentage: 0.6 }]
        },
        options: chartOpts(d, { indexAxis: 'y' })
      });
    }

    destroyChart('satisfaction');
    const satCtx = document.getElementById('satisfactionChart');
    if (satCtx) {
      const total = customers.length || 1;
      const activeCount = customers.filter(c => c.status === 'Active').length;
      const sat = Math.round((activeCount / total) * 100);
      chartInstances['satisfaction'] = new Chart(satCtx, {
        type: 'doughnut',
        data: {
          labels: ['Satisfied', 'Unsatisfied'],
          datasets: [{ data: [sat, 100 - sat], backgroundColor: ['#10b981', d.grid], borderWidth: 0, borderRadius: 3 }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: '72%', plugins: { legend: { position: 'bottom', labels: { color: d.text, font: { family: 'Inter', size: 11 } } } } }
      });
    }

    destroyChart('topCompanies');
    const tcCtx = document.getElementById('topCompaniesChart');
    if (tcCtx) {
      const compRev = {};
      customers.forEach(c => { const k = c.company || 'Unknown'; compRev[k] = (compRev[k] || 0) + (parseFloat(c.revenue) || 0); });
      const sorted = Object.entries(compRev).sort((a, b) => b[1] - a[1]).slice(0, 5);
      chartInstances['topCompanies'] = new Chart(tcCtx, {
        type: 'bar',
        data: {
          labels: sorted.map(s => s[0].length > 18 ? s[0].slice(0, 16) + '...' : s[0]),
          datasets: [{ data: sorted.map(s => s[1]), backgroundColor: ['#4361ee', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6'], borderRadius: 5, barPercentage: 0.6 }]
        },
        options: chartOpts(d)
      });
    }

    destroyChart('statusBreakdown');
    const sbCtx = document.getElementById('statusBreakdownChart');
    if (sbCtx) {
      const sc = {};
      customers.forEach(c => { sc[c.status] = (sc[c.status] || 0) + 1; });
      chartInstances['statusBreakdown'] = new Chart(sbCtx, {
        type: 'pie',
        data: {
          labels: Object.keys(sc),
          datasets: [{ data: Object.values(sc), backgroundColor: ['#10b981', '#ef4444', '#f59e0b', '#06b6d4'], borderWidth: 2, borderColor: d.bg }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: d.text, padding: 14, font: { family: 'Inter', size: 11 } } } } }
      });
    }
  }

  /* ============ MODALS ============ */
  function openModal(id) {
    const o = $(`#${id}`);
    o.style.display = 'flex';
    requestAnimationFrame(() => o.classList.add('show'));
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const o = $(`#${id}`);
    o.classList.remove('show');
    setTimeout(() => { o.style.display = 'none'; document.body.style.overflow = ''; }, 250);
  }

  /* ============ TOAST ============ */
  function showToast(message, type) {
    const container = $('#toastContainer');
    const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' };
    const toast = document.createElement('div');
    toast.className = `toast ${type || 'info'}`;
    toast.innerHTML = `
      <i class="fas ${icons[type] || icons.info}"></i>
      <span class="toast-message">${message}</span>
      <button class="toast-close"><i class="fas fa-xmark"></i></button>
    `;
    container.appendChild(toast);
    toast.querySelector('.toast-close').addEventListener('click', () => removeToast(toast));
    setTimeout(() => removeToast(toast), 3500);
  }

  function removeToast(toast) {
    if (toast.classList.contains('removing')) return;
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }

  /* ============ HELPERS ============ */
  function formatDate(dateStr) {
    if (!dateStr) return '-';
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch { return dateStr; }
  }

  function formatINR(amount) {
    const num = parseFloat(amount) || 0;
    if (num >= 10000000) return '\u20B9' + (num / 10000000).toFixed(1) + ' Cr';
    if (num >= 100000) return '\u20B9' + (num / 100000).toFixed(1) + ' L';
    return '\u20B9' + num.toLocaleString('en-IN');
  }

  function timeAgo(dateStr) {
    const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return formatDate(dateStr);
  }

  return {
    init,
    navigateTo,
    editCustomer,
    confirmDelete,
    viewCustomer,
    viewProfile,
    goToPage
  };
})();

document.addEventListener('DOMContentLoaded', CRMApp.init);
