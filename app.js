(function () {
  "use strict";

  const STORAGE_KEY = "work-us-directory-v1";
  const starterProfiles = {
    workers: [
      { id: "w-1", name: "Maya Bennett", location: "Austin, TX", detail: "Residential electrical", email: "maya.bennett@example.com", status: "Available now" },
      { id: "w-2", name: "Andre Wilson", location: "Denver, CO", detail: "Finish carpentry", email: "andre.wilson@example.com", status: "Available now" },
      { id: "w-3", name: "Sofia Martinez", location: "Phoenix, AZ", detail: "Commercial painting", email: "sofia.martinez@example.com", status: "Open to work" },
      { id: "w-4", name: "Noah Kim", location: "Portland, OR", detail: "HVAC installation", email: "noah.kim@example.com", status: "Available now" },
      { id: "w-5", name: "Tiana Brooks", location: "Atlanta, GA", detail: "Plumbing & pipefitting", email: "tiana.brooks@example.com", status: "Open to work" }
    ],
    owners: [
      { id: "o-1", name: "Elliot Parker", location: "Austin, TX", detail: "Parker Build Co.", email: "elliot.parker@example.com", status: "Hiring now" },
      { id: "o-2", name: "Priya Shah", location: "Denver, CO", detail: "Shah Property Group", email: "priya.shah@example.com", status: "Hiring now" },
      { id: "o-3", name: "Marcus Reed", location: "Portland, OR", detail: "Reed & Sons Renovation", email: "marcus.reed@example.com", status: "Building a team" },
      { id: "o-4", name: "Grace Chen", location: "Atlanta, GA", detail: "Brightline Contracting", email: "grace.chen@example.com", status: "Hiring now" }
    ]
  };

  const copy = {
    workers: { title: "Meet the workers", subtitle: "Skilled people, ready for their next opportunity.", search: "Search worker names", result: "workers", detail: "SPECIALTY", empty: "No workers found", emptyCopy: "Try another name or invite a worker to the network.", fieldLabel: "Main skill", placeholder: "e.g. Electrical work" },
    owners: { title: "Meet the owners", subtitle: "Local teams looking for great people to work with.", search: "Search owner names", result: "owners", detail: "COMPANY", empty: "No owners found", emptyCopy: "Try another name or add an owner to the network.", fieldLabel: "Company or team", placeholder: "e.g. Northside Builders" }
  };

  let profiles = loadProfiles();
  let currentView = "workers";
  const queries = { workers: "", owners: "" };
  let toastTimer;

  const list = document.getElementById("profile-list");
  const search = document.getElementById("directory-search");
  const dialog = document.getElementById("signup-dialog");
  const form = document.getElementById("signup-form");
  const typeSelect = document.getElementById("profile-type");
  const detailLabel = document.getElementById("detail-label");
  const detailInput = document.getElementById("detail-input");
  const emptyState = document.getElementById("empty-state");

  function loadProfiles() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.workers) && Array.isArray(saved.owners)) return saved;
    } catch (error) {
      // Keep the sample directory when storage is unavailable or invalid.
    }
    return JSON.parse(JSON.stringify(starterProfiles));
  }

  function saveProfiles() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
    } catch (error) {
      showToast("Profile added for this session.");
    }
  }

  function initials(name) {
    return name.trim().split(/s+/).slice(0, 2).map(function (part) { return part.charAt(0); }).join("").toUpperCase();
  }

  function makeCell(className, text) {
    const cell = document.createElement("span");
    cell.className = className;
    cell.textContent = text;
    return cell;
  }

  function createProfileRow(profile, index) {
    const row = document.createElement("article");
    row.className = "profile-row";

    const identity = document.createElement("div");
    identity.className = "identity";
    const avatar = document.createElement("span");
    avatar.className = "profile-avatar tone-" + (index % 4);
    avatar.textContent = initials(profile.name);
    const nameWrap = document.createElement("span");
    nameWrap.style.minWidth = "0";
    const name = document.createElement("span");
    name.className = "profile-name";
    name.textContent = profile.name;
    const meta = document.createElement("span");
    meta.className = "profile-meta";
    meta.textContent = currentView === "workers" ? "Independent worker" : "Business owner";
    nameWrap.append(name, meta);
    identity.append(avatar, nameWrap);

    const location = makeCell("cell-text location-cell", profile.location);
    const detailWrap = document.createElement("span");
    detailWrap.className = "skill-cell";
    const detail = document.createElement("span");
    detail.className = "skill-chip";
    detail.textContent = profile.detail;
    detailWrap.append(detail);

    const status = document.createElement("span");
    status.className = "availability" + (currentView === "owners" ? " is-owner" : "");
    const dot = document.createElement("span");
    dot.className = "availability-dot";
    const statusText = document.createElement("span");
    statusText.textContent = profile.status;
    status.append(dot, statusText);

    const action = document.createElement("a");
    action.className = "row-action";
    action.href = "mailto:" + encodeURIComponent(profile.email);
    action.setAttribute("aria-label", "Contact " + profile.name);
    action.title = "Contact " + profile.name;
    action.textContent = "↗";

    row.append(identity, location, detailWrap, status, action);
    return row;
  }

  function render() {
    const content = copy[currentView];
    const query = queries[currentView].trim().toLocaleLowerCase();
    const all = profiles[currentView];
    const visible = all.filter(function (profile) { return profile.name.toLocaleLowerCase().includes(query); });

    document.getElementById("crumb-current").textContent = currentView === "workers" ? "Workers" : "Owners";
    document.getElementById("section-number").textContent = currentView === "workers" ? "01" : "02";
    document.getElementById("section-title").textContent = content.title;
    document.getElementById("section-subtitle").textContent = content.subtitle;
    document.getElementById("detail-column-title").textContent = content.detail;
    search.placeholder = content.search;
    search.setAttribute("aria-label", content.search);
    document.getElementById("result-label").textContent = content.result;
    document.getElementById("result-count").textContent = visible.length;
    document.getElementById("footer-visible").textContent = visible.length;
    document.getElementById("footer-total").textContent = all.length;
    document.getElementById("worker-count").textContent = profiles.workers.length;
    document.getElementById("owner-count").textContent = profiles.owners.length;
    document.getElementById("total-count").textContent = profiles.workers.length + profiles.owners.length;
    document.getElementById("worker-nav-count").textContent = profiles.workers.length;
    document.getElementById("owner-nav-count").textContent = profiles.owners.length;
    document.getElementById("network-count").textContent = profiles.workers.length + profiles.owners.length;

    document.querySelectorAll("[data-view]").forEach(function (button) {
      const selected = button.dataset.view === currentView;
      if (button.classList.contains("nav-item")) {
        button.classList.toggle("is-active", selected);
        if (selected) button.setAttribute("aria-current", "page"); else button.removeAttribute("aria-current");
      } else {
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-selected", String(selected));
      }
    });

    list.replaceChildren();
    visible.forEach(function (profile, index) { list.append(createProfileRow(profile, index)); });
    emptyState.hidden = visible.length > 0;
    document.getElementById("empty-title").textContent = query ? content.empty : "Be the first to join";
    document.getElementById("empty-copy").textContent = query ? content.emptyCopy : "Create a profile and make your next connection.";
  }

  function switchView(view) {
    if (!copy[view]) return;
    currentView = view;
    search.value = queries[currentView];
    render();
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("is-visible"); }, 2800);
  }

  function syncDetailField() {
    const selected = typeSelect.value;
    const content = copy[selected === "owner" ? "owners" : "workers"];
    detailLabel.textContent = content.fieldLabel;
    detailInput.placeholder = content.placeholder;
  }

  document.querySelectorAll("[data-view]").forEach(function (button) {
    button.addEventListener("click", function () { switchView(button.dataset.view); });
  });

  search.addEventListener("input", function () {
    queries[currentView] = search.value;
    render();
    search.focus();
    search.setSelectionRange(search.value.length, search.value.length);
  });

  document.getElementById("open-signup").addEventListener("click", function () {
    typeSelect.value = currentView === "owners" ? "owner" : "worker";
    syncDetailField();
    dialog.showModal();
    form.elements.name.focus();
  });
  document.getElementById("empty-join").addEventListener("click", function () {
    typeSelect.value = currentView === "owners" ? "owner" : "worker";
    syncDetailField();
    dialog.showModal();
    form.elements.name.focus();
  });
  document.getElementById("close-signup").addEventListener("click", function () { dialog.close(); });
  typeSelect.addEventListener("change", syncDetailField);
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const data = new FormData(form);
    const type = data.get("type") === "owner" ? "owners" : "workers";
    const newProfile = {
      id: "p-" + Date.now().toString(36),
      name: String(data.get("name")).trim(),
      location: String(data.get("location")).trim(),
      detail: String(data.get("detail")).trim(),
      email: String(data.get("email")).trim(),
      status: type === "owners" ? "Hiring now" : "Available now"
    };
    profiles[type].unshift(newProfile);
    saveProfiles();
    queries[type] = "";
    switchView(type);
    form.reset();
    syncDetailField();
    dialog.close();
    showToast("You’re in. Your profile is now in the directory.");
  });

  document.addEventListener("keydown", function (event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      search.focus();
    }
    if (event.key === "Escape" && dialog.open) dialog.close();
  });

  render();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {
        // The directory still works if offline app support is unavailable.
      });
    });
  }
}());
