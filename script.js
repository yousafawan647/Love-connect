/* =========================================================
   LoveConnect — script.js
   Vanilla JS, frontend-only demo. All profiles are fictional.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Demo data (fictional profiles) ---------- */
  const U = (id, w, h) =>
    "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + (w || 800) + "&h=" + (h || 1000) + "&q=80";

  const PROFILES = [
    { id: 1,  name: "Sofia",  age: 27, gender: "woman", location: "Milan, Italy",         bio: "Architect who believes the best conversations happen over espresso. I love gallery weekends, lake swims and cooking slow Sunday pasta.", interests: ["Art", "Travel", "Cooking"],     photo: "1494790108377-be9c29b29330", verified: true,  likesYou: true  },
    { id: 2,  name: "James",  age: 31, gender: "man",   location: "London, UK",           bio: "Product designer and amateur baker. Happiest on a long coastal walk with a good playlist and someone who laughs easily.", interests: ["Design", "Baking", "Hiking"],  photo: "1507003211169-0a1dd7228f2d", verified: true,  likesYou: false },
    { id: 3,  name: "Amara",  age: 29, gender: "woman", location: "Lagos, Nigeria",       bio: "Storyteller, foodie and lifelong dancer. Looking for kindness, ambition and someone who is not afraid to be silly.",       interests: ["Dance", "Food", "Books"],      photo: "1531746020798-e6953c6e8e04", verified: true,  likesYou: true  },
    { id: 4,  name: "Liam",   age: 33, gender: "man",   location: "Toronto, Canada",      bio: "Teacher and weekend canoeist. I make a very good pancake and an even better playlist for road trips.",                    interests: ["Outdoors", "Music", "Coffee"], photo: "1500648767791-00dcc994a43e", verified: false, likesYou: false },
    { id: 5,  name: "Yuki",   age: 26, gender: "woman", location: "Tokyo, Japan",         bio: "Illustrator with a soft spot for jazz bars, quiet bookshops and ramen at midnight. Curious, calm and a little mischievous.", interests: ["Illustration", "Jazz", "Cinema"], photo: "1534528741775-53994a69daeb", verified: true,  likesYou: false },
    { id: 6,  name: "Daniel", age: 35, gender: "man",   location: "New York, USA",        bio: "Chef who still gets excited about farmers markets. Looking for a partner in crime for late dinners and early flights.",     interests: ["Cooking", "Travel", "Wine"],   photo: "1472099645785-5658abf4ff4e", verified: true,  likesYou: true  },
    { id: 7,  name: "Elena",  age: 30, gender: "woman", location: "Barcelona, Spain",     bio: "Marine biologist by day, salsa dancer by night. I collect sea glass, sunsets and people with good stories.",               interests: ["Ocean", "Salsa", "Photography"], photo: "1438761681033-6461ffad8d80", verified: true,  likesYou: false },
    { id: 8,  name: "Omar",   age: 32, gender: "man",   location: "Dubai, UAE",           bio: "Engineer and keen photographer. I love desert sunrises, thoughtful conversation and finding the best karak in any city.",   interests: ["Photography", "Tech", "Tea"],  photo: "1506794778202-cad84cf45f1d", verified: true,  likesYou: false },
    { id: 9,  name: "Chloe",  age: 28, gender: "woman", location: "Paris, France",        bio: "Florist with a travelling heart. Sundays are for markets, old films and wandering with no plan at all.",                   interests: ["Flowers", "Cinema", "Markets"], photo: "1544005313-94ddf0286df2", verified: false, likesYou: true  },
    { id: 10, name: "Lucas",  age: 29, gender: "man",   location: "São Paulo, Brazil",    bio: "Musician and part-time surf coach. Warm, spontaneous and always up for live music or a late beach walk.",                  interests: ["Music", "Surfing", "Friends"], photo: "1539571696357-5a69c17a67c6", verified: true,  likesYou: false },
    { id: 11, name: "Priya",  age: 28, gender: "woman", location: "Mumbai, India",        bio: "Doctor who unwinds with watercolours and street food. Family-minded, ambitious and endlessly curious about people.",         interests: ["Painting", "Food", "Wellness"], photo: "1524504388940-b1c1722653e1", verified: true,  likesYou: false },
    { id: 12, name: "Noah",   age: 34, gender: "man",   location: "Sydney, Australia",    bio: "Architect and weekend sailor. Believer in good coffee, honest conversation and dogs on every beach.",                      interests: ["Sailing", "Coffee", "Dogs"],   photo: "1463453091185-61582044d556", verified: false, likesYou: true  }
  ];

  const PLANS = {
    free:    { name: "Free",    limit: 5,        icon: "♥", monthly: 0,  yearly: 0  },
    gold:    { name: "Gold",    limit: 25,       icon: "★", monthly: 19, yearly: 13 },
    premium: { name: "Premium", limit: Infinity, icon: "♛", monthly: 39, yearly: 27 }
  };

  /* ---------- State + safe storage ---------- */
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem("lc_" + key); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem("lc_" + key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
    }
  };

  const state = {
    page: "home",
    likes: store.get("likes", []),
    plan: store.get("plan", "free"),
    user: store.get("user", null),
    billing: "monthly",
    matchFilter: "all",
    pendingPlan: null,
    filters: { search: "", location: "all", gender: "all", min: 18, max: 60, sort: "featured" }
  };
  if (!PLANS[state.plan]) state.plan = "free";
  if (!Array.isArray(state.likes)) state.likes = [];

  /* ---------- Helpers ---------- */
  const $  = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const byId = (id) => PROFILES.find((p) => p.id === id);
  const isLiked = (id) => state.likes.includes(id);
  const initials = (n) => n.slice(0, 1).toUpperCase();
  const limit = () => PLANS[state.plan].limit;

  const ICON = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-4.9-8-11a4.5 4.5 0 018-2.7A4.5 4.5 0 0120 10c0 6.1-8 11-8 11z" stroke-linejoin="round"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 2 3.1-.3 1 3 2.7 1.6-.9 3 .9 3-2.7 1.6-1 3-3.1-.3L12 22l-2.4-2-3.1.3-1-3-2.7-1.6.9-3-.9-3L5.5 7.700l1-3 3.100.3L12 2z"/><path d="M8.500 12l2.500 2.500 4.500-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function toast(message, type, icon) {
    const region = $("#toastRegion");
    const el = document.createElement("div");
    el.className = "toast " + (type || "");
    const ico = document.createElement("span");
    ico.className = "t-ico";
    ico.textContent = icon || "♥";
    const txt = document.createElement("span");
    txt.textContent = message;
    el.append(ico, txt);
    region.appendChild(el);
    setTimeout(() => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 380);
    }, 3400);
    while (region.children.length > 3) region.firstChild.remove();
  }

  /* ---------- Image fallback (broken Unsplash URL => elegant initial) ---------- */
  document.addEventListener("error", function (e) {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const holder = img.closest(".card-photo, .pm-photo");
    if (holder) { holder.classList.add("fallback"); return; }
    img.style.visibility = "hidden";
  }, true);

  /* ---------- Router ---------- */
  const PAGES = ["home", "discover", "matches", "membership"];

  function showPage(name, opts) {
    if (!PAGES.includes(name)) name = "home";
    state.page = name;
    $$("[data-page-section]").forEach((sec) => { sec.hidden = sec.dataset.pageSection !== name; });
    $$(".nav-link").forEach((l) => l.classList.toggle("active", l.dataset.page === name));
    closeMenu();
    if (name === "discover") renderDiscover();
    if (name === "matches") renderMatches();
    if (name === "membership") renderMembership();
    if (name === "home") { renderFeatured(); runCounters(); }
    if (!opts || !opts.silent) {
      if (location.hash.replace("#", "") !== name) history.replaceState(null, "", "#" + name);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    observeReveals();
  }

  /* ---------- Card rendering ---------- */
  function cardHTML(p, mode, i) {
    const liked = isLiked(p.id);
    const mutual = liked && p.likesYou;
    const tags = p.interests.map((t) => '<span class="tag">' + t + "</span>").join("");
    const verified = p.verified ? '<span class="verified">' + ICON.check + "Verified</span>" : "";
    const mutualTag = mode === "matches" && mutual ? '<span class="mutual-tag">♥ Mutual match</span>' : "";
    const photo =
      '<div class="card-photo" data-view="' + p.id + '" data-initials="' + initials(p.name) + '" role="button" tabindex="0" aria-label="View ' + p.name + "'s profile\">" +
        '<img src="' + U(p.photo, 700, 875) + '" alt="Portrait of ' + p.name + ", " + p.age + ", from " + p.location + '" loading="lazy" />' +
        verified + mutualTag +
        '<div class="card-overlay"><h3>' + p.name + ", <span>" + p.age + "</span></h3>" +
        '<div class="card-loc">' + ICON.pin + p.location + "</div></div>" +
      "</div>";

    let actions;
    if (mode === "matches") {
      actions =
        '<div class="match-actions">' +
          '<button class="btn btn-primary" data-message="' + p.id + '" type="button">' + (mutual ? "Say hello" : "Send a wave") + "</button>" +
          '<button class="btn btn-outline" data-unlike="' + p.id + '" type="button">Remove</button>' +
        "</div>";
    } else {
      actions =
        '<div class="card-actions">' +
          '<button class="btn btn-outline view-btn" data-view="' + p.id + '" type="button">View profile</button>' +
          '<button class="like-btn' + (liked ? " liked" : "") + '" data-like="' + p.id + '" aria-pressed="' + liked + '" aria-label="' + (liked ? "Unlike " : "Like ") + p.name + '" type="button">' + ICON.heart + "</button>" +
        "</div>";
    }

    return (
      '<article class="card" style="animation-delay:' + Math.min(i * 60, 480) + 'ms" data-card="' + p.id + '">' +
        photo +
        '<div class="card-body"><p class="card-bio">' + p.bio + '</p><div class="tags">' + tags + "</div>" + actions + "</div>" +
      "</article>"
    );
  }

  function renderFeatured() {
    const grid = $("#featuredGrid");
    if (!grid) return;
    grid.innerHTML = [1, 3, 6].map((id, i) => cardHTML(byId(id), "discover", i)).join("");
  }

  /* ---------- Discover ---------- */
  function populateLocations() {
    const sel = $("#filterLocation");
    const countries = Array.from(new Set(PROFILES.map((p) => p.location.split(", ")[1]))).sort();
    countries.forEach((c) => {
      const o = document.createElement("option");
      o.value = c; o.textContent = c;
      sel.appendChild(o);
    });
  }

  function getFiltered() {
    const f = state.filters;
    const q = f.search.trim().toLowerCase();
    let list = PROFILES.filter((p) => {
      if (p.age < f.min || p.age > f.max) return false;
      if (f.gender !== "all" && p.gender !== f.gender) return false;
      if (f.location !== "all" && p.location.split(", ")[1] !== f.location) return false;
      if (q) {
        const hay = (p.name + " " + p.location + " " + p.interests.join(" ")).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (f.sort === "age-asc") list.sort((a, b) => a.age - b.age);
    else if (f.sort === "age-desc") list.sort((a, b) => b.age - a.age);
    else if (f.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }

  function renderDiscover() {
    const list = getFiltered();
    $("#discoverGrid").innerHTML = list.map((p, i) => cardHTML(p, "discover", i)).join("");
    $("#discoverEmpty").hidden = list.length > 0;
    $("#resultsCount").textContent = list.length + (list.length === 1 ? " profile" : " profiles") + " found";
    updateLikesLeft();
  }

  function updateLikesLeft() {
    const el = $("#likesLeft");
    if (!el) return;
    if (limit() === Infinity) el.innerHTML = "<strong>Premium:</strong> unlimited likes";
    else el.innerHTML = "<strong>" + state.likes.length + " / " + limit() + "</strong> likes used on your " + PLANS[state.plan].name + " plan";
  }

  function updateRangeUI() {
    const min = $("#ageMin"), max = $("#ageMax");
    let a = +min.value, b = +max.value;
    if (a > b) { if (document.activeElement === min) { a = b; min.value = a; } else { b = a; max.value = b; } }
    state.filters.min = a; state.filters.max = b;
    $("#ageLabel").textContent = a + " – " + b;
    const lo = ((a - 18) / (60 - 18)) * 100, hi = ((b - 18) / (60 - 18)) * 100;
    $("#rangeTrack").style.background =
      "linear-gradient(to right, var(--line) " + lo + "%, var(--rose) " + lo + "%, var(--burgundy) " + hi + "%, var(--line) " + hi + "%)";
  }

  function resetFilters() {
    state.filters = { search: "", location: "all", gender: "all", min: 18, max: 60, sort: "featured" };
    $("#filterSearch").value = "";
    $("#filterLocation").value = "all";
    $("#filterGender").value = "all";
    $("#filterSort").value = "featured";
    $("#ageMin").value = 18; $("#ageMax").value = 60;
    updateRangeUI();
    renderDiscover();
  }

  /* ---------- Likes ---------- */
  function toggleLike(id, sourceBtn) {
    const p = byId(id);
    if (!p) return;
    if (isLiked(id)) {
      state.likes = state.likes.filter((x) => x !== id);
      store.set("likes", state.likes);
      toast("Removed " + p.name + " from your matches.", "", "♡");
    } else {
      if (state.likes.length >= limit()) {
        toast("You have reached the " + limit() + " likes on the " + PLANS[state.plan].name + " plan. Upgrade to keep liking.", "warn", "★");
        if (state.plan !== "premium") setTimeout(() => showPage("membership"), 900);
        return;
      }
      state.likes.push(id);
      store.set("likes", state.likes);
      if (p.likesYou) toast("It's a match! " + p.name + " likes you too.", "success", "💞");
      else toast("You liked " + p.name + ". We will let you know if it is mutual.", "", "♥");
      if (sourceBtn) { sourceBtn.classList.add("burst"); setTimeout(() => sourceBtn.classList.remove("burst"), 500); }
    }
    syncLikeUI();
  }

  function syncLikeUI() {
    updateNavCount();
    $$("[data-like]").forEach((btn) => {
      const id = +btn.dataset.like, liked = isLiked(id), p = byId(id);
      btn.classList.toggle("liked", liked);
      btn.setAttribute("aria-pressed", liked);
      btn.setAttribute("aria-label", (liked ? "Unlike " : "Like ") + p.name);
    });
    updateLikesLeft();
    if (state.page === "matches") renderMatches();
    syncProfileModalLike();
  }

  function updateNavCount() {
    const b = $("#navMatchCount");
    b.textContent = state.likes.length;
    b.hidden = state.likes.length === 0;
  }

  /* ---------- Matches ---------- */
  function renderMatches() {
    const liked = state.likes.map(byId).filter(Boolean);
    const mutual = liked.filter((p) => p.likesYou);
    $("#statLiked").textContent = liked.length;
    $("#statMutual").textContent = mutual.length;

    let list = liked;
    if (state.matchFilter === "mutual") list = mutual;
    if (state.matchFilter === "pending") list = liked.filter((p) => !p.likesYou);

    $("#matchesGrid").innerHTML = list.map((p, i) => cardHTML(p, "matches", i)).join("");
    $("#matchesEmpty").hidden = list.length > 0;
    $("#matchesToolbar").style.display = liked.length ? "" : "none";

    const emptyTitle = $("#matchesEmpty h3"), emptyText = $("#matchesEmpty p");
    if (liked.length && !list.length) {
      emptyTitle.textContent = state.matchFilter === "mutual" ? "No mutual matches yet" : "Nothing pending";
      emptyText.textContent = "Keep exploring. Mutual matches will appear here as soon as someone likes you back.";
    } else {
      emptyTitle.textContent = "No matches yet";
      emptyText.textContent = "Head to Discover and like a few profiles. They will show up here.";
    }
    $$("[data-match-filter]").forEach((t) => t.classList.toggle("active", t.dataset.matchFilter === state.matchFilter));
  }

  /* ---------- Membership ---------- */
  function renderMembership() {
    $$(".price-card").forEach((card) => {
      const key = card.dataset.plan;
      const amount = $(".amount", card);
      amount.textContent = amount.dataset[state.billing];
      $(".per", card).textContent = key === "free" ? "forever" : state.billing === "yearly" ? "/ month, billed yearly" : "/ month";
      card.classList.toggle("current", key === state.plan);
      const btn = $(".plan-btn", card);
      if (key === state.plan) { btn.textContent = "Your current plan"; btn.disabled = true; btn.style.opacity = ".6"; btn.style.cursor = "default"; }
      else {
        btn.disabled = false; btn.style.opacity = ""; btn.style.cursor = "";
        btn.textContent = key === "free" ? "Switch to Free" : key === "gold" ? "Upgrade to Gold" : "Go Premium";
      }
    });
    $$("[data-billing]").forEach((b) => b.classList.toggle("active", b.dataset.billing === state.billing));
  }

  function openPlanModal(key) {
    const plan = PLANS[key];
    state.pendingPlan = key;
    const price = state.billing === "yearly" ? plan.yearly : plan.monthly;
    const icon = $("#planModalIcon");
    icon.textContent = plan.icon;
    icon.className = "plan-modal-icon " + key;
    $("#planTitle").textContent = key === "free" ? "Switch to Free?" : "Upgrade to " + plan.name;
    $("#planModalText").textContent = key === "free"
      ? "You will return to the free plan. This is a demo, so nothing is charged."
      : "This is a demo, so no payment is taken. Your plan will simply update in this browser.";
    $("#planSummary").innerHTML =
      "<div><span>Plan</span><strong>" + plan.name + "</strong></div>" +
      "<div><span>Billing</span><strong>" + (key === "free" ? "None" : state.billing === "yearly" ? "Yearly (30% off)" : "Monthly") + "</strong></div>" +
      "<div><span>Price</span><strong>$" + price + " / month</strong></div>" +
      "<div><span>Likes</span><strong>" + (plan.limit === Infinity ? "Unlimited" : plan.limit) + "</strong></div>";
    openModal("planModal");
  }

  function confirmPlan() {
    const key = state.pendingPlan;
    if (!key) return;
    state.plan = key;
    store.set("plan", key);
    closeModal("planModal");
    updatePlanPill();
    renderMembership();
    updateLikesLeft();
    toast(key === "free" ? "You are back on the Free plan." : "Welcome to " + PLANS[key].name + "! Your demo plan is active.", "success", PLANS[key].icon);
  }

  function updatePlanPill() {
    const pill = $("#planPill");
    if (state.plan === "free") { pill.hidden = true; return; }
    pill.hidden = false;
    pill.textContent = PLANS[state.plan].name;
    pill.className = "plan-pill " + state.plan;
  }

  /* ---------- Modals ---------- */
  let lastFocus = null;
  function openModal(id) {
    const m = document.getElementById(id);
    lastFocus = document.activeElement;
    m.classList.add("open");
    m.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    setTimeout(() => { const f = $("input:not([type=hidden]), .btn-primary, button", m); if (f && id === "authModal") f.focus({ preventScroll: true }); }, 120);
  }
  function closeModal(id) {
    const m = document.getElementById(id);
    m.classList.remove("open");
    m.setAttribute("aria-hidden", "true");
    if (!$(".modal.open")) document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* ---------- Profile modal ---------- */
  let viewingId = null;
  function openProfile(id) {
    const p = byId(id);
    if (!p) return;
    viewingId = id;
    const photo = $("#pmPhoto");
    photo.classList.remove("fallback");
    photo.dataset.initials = initials(p.name);
    photo.innerHTML = '<img src="' + U(p.photo, 800, 1000) + '" alt="Portrait of ' + p.name + '" />';
    $("#pmName").textContent = p.name + ", " + p.age;
    $("#pmMeta").textContent = p.location + (p.verified ? " · Verified profile" : "");
    $("#pmBio").textContent = p.bio;
    $("#pmTags").innerHTML = p.interests.map((t) => '<span class="tag">' + t + "</span>").join("");
    syncProfileModalLike();
    openModal("profileModal");
  }
  function syncProfileModalLike() {
    if (viewingId === null) return;
    const p = byId(viewingId);
    $("#pmLike").textContent = isLiked(viewingId) ? "♥ Liked · tap to unlike" : "♡ Like " + p.name;
  }

  /* ---------- Auth ---------- */
  function setAuthTab(tab) {
    const login = tab === "login";
    $("#loginForm").hidden = !login;
    $("#signupForm").hidden = login;
    $("#tabLogin").classList.toggle("active", login);
    $("#tabSignup").classList.toggle("active", !login);
    $("#authTitle").textContent = login ? "Welcome back" : "Create your account";
    $("#authSub").textContent = login ? "Sign in to continue your journey." : "Join free and start meeting thoughtful people.";
  }

  function openAuth(tab) {
    if (state.user && tab === "login") {
      // Already signed in: the button acts as logout
      logout();
      return;
    }
    setAuthTab(tab || "login");
    clearErrors();
    openModal("authModal");
  }

  function setError(input, msg) {
    const field = input.closest(".field");
    field.classList.toggle("invalid", !!msg);
    $(".error", field).textContent = msg || "";
  }
  function clearErrors() {
    $$(".field").forEach((f) => { f.classList.remove("invalid"); const e = $(".error", f); if (e) e.textContent = ""; });
    $("#termsError").textContent = "";
  }
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  function handleLogin(e) {
    e.preventDefault();
    const em = $("#loginEmail"), pw = $("#loginPass");
    let ok = true;
    if (!emailOk(em.value.trim())) { setError(em, "Please enter a valid email address."); ok = false; } else setError(em, "");
    if (pw.value.length < 1) { setError(pw, "Please enter your password."); ok = false; } else setError(pw, "");
    if (!ok) return;
    const name = em.value.trim().split("@")[0].replace(/[^a-zA-Z]/g, " ").trim().split(" ")[0] || "Member";
    signIn(name.charAt(0).toUpperCase() + name.slice(1));
    e.target.reset();
  }

  function handleSignup(e) {
    e.preventDefault();
    const nm = $("#signName"), em = $("#signEmail"), ag = $("#signAge"), pw = $("#signPass"), terms = $("#signTerms");
    let ok = true;
    if (nm.value.trim().length < 2) { setError(nm, "Please enter your first name."); ok = false; } else setError(nm, "");
    if (!emailOk(em.value.trim())) { setError(em, "Please enter a valid email address."); ok = false; } else setError(em, "");
    if (!(+ag.value >= 18 && +ag.value <= 99)) { setError(ag, "You must be 18 or older."); ok = false; } else setError(ag, "");
    if (pw.value.length < 6) { setError(pw, "Use at least 6 characters."); ok = false; } else setError(pw, "");
    $("#termsError").textContent = terms.checked ? "" : "Please confirm to continue.";
    if (!terms.checked) ok = false;
    if (!ok) return;
    signIn(nm.value.trim().charAt(0).toUpperCase() + nm.value.trim().slice(1), true);
    e.target.reset();
  }

  function signIn(name, isNew) {
    state.user = { name: name };
    store.set("user", state.user);
    closeModal("authModal");
    updateAuthUI();
    toast(isNew ? "Welcome to LoveConnect, " + name + "! (demo account)" : "Welcome back, " + name + "!", "success", "♥");
  }

  function logout() {
    state.user = null;
    store.set("user", null);
    updateAuthUI();
    toast("You have been logged out of the demo.", "", "👋");
  }

  function updateAuthUI() {
    const btn = $("#authBtn"), join = $("#joinBtn"), mobile = $(".nav-actions-mobile .btn");
    if (state.user) {
      btn.textContent = "Hi, " + state.user.name + " · Log out";
      join.hidden = true;
      mobile.textContent = "Log out (" + state.user.name + ")";
    } else {
      btn.textContent = "Login";
      join.hidden = false;
      mobile.textContent = "Login";
    }
  }

  /* ---------- Mobile menu ---------- */
  function closeMenu() {
    $("#mainNav").classList.remove("open");
    const t = $("#menuToggle");
    t.setAttribute("aria-expanded", "false");
    t.setAttribute("aria-label", "Open menu");
  }
  function toggleMenu() {
    const nav = $("#mainNav"), t = $("#menuToggle");
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    t.setAttribute("aria-expanded", open);
    t.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  /* ---------- Counters + reveal ---------- */
  let countersDone = false;
  function runCounters() {
    if (countersDone) return;
    const els = $$("[data-count]");
    const fmt = (n) => (n >= 1000000 ? (n / 1000000).toFixed(1) + "M" : n >= 1000 ? Math.round(n / 1000) + "K" : String(n));
    const start = performance.now(), dur = 1600;
    countersDone = true;
    function tick(now) {
      const t = Math.min((now - start) / dur, 1), eased = 1 - Math.pow(1 - t, 3);
      els.forEach((el) => {
        const target = +el.dataset.count, v = Math.round(target * eased);
        el.textContent = fmt(v) + (el.dataset.suffix || "") + (target >= 1000000 && t === 1 ? "+" : "");
      });
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  let io = null;
  function observeReveals() {
    const targets = $$(".page:not([hidden]) .step, .page:not([hidden]) .safety-card, .page:not([hidden]) .quote, .page:not([hidden]) .price-card, .page:not([hidden]) .section-head");
    if (!("IntersectionObserver" in window)) { targets.forEach((t) => t.classList.add("visible")); return; }
    if (!io) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
      }, { threshold: 0.12 });
    }
    targets.forEach((t) => {
      if (!t.classList.contains("reveal")) t.classList.add("reveal");
      if (!t.classList.contains("visible")) io.observe(t);
    });
  }

  /* ---------- Events ---------- */
  function bindEvents() {
    // Delegated clicks
    document.addEventListener("click", function (e) {
      const t = e.target;

      const authBtn = t.closest("[data-open-auth]");
      if (authBtn) { e.preventDefault(); closeMenu(); openAuth(authBtn.dataset.openAuth); return; }

      const pageBtn = t.closest("[data-page]");
      if (pageBtn) { e.preventDefault(); showPage(pageBtn.dataset.page); return; }

      const likeBtn = t.closest("[data-like]");
      if (likeBtn) { toggleLike(+likeBtn.dataset.like, likeBtn); return; }

      const unlike = t.closest("[data-unlike]");
      if (unlike) { toggleLike(+unlike.dataset.unlike); return; }

      const msg = t.closest("[data-message]");
      if (msg) {
        const p = byId(+msg.dataset.message);
        toast(p.likesYou ? "Chat with " + p.name + " opens here in the full product." : "A friendly wave was sent to " + p.name + " (demo).", "success", "💬");
        return;
      }

      const view = t.closest("[data-view]");
      if (view) { openProfile(+view.dataset.view); return; }

      const mf = t.closest("[data-match-filter]");
      if (mf) { state.matchFilter = mf.dataset.matchFilter; renderMatches(); return; }

      const bill = t.closest("[data-billing]");
      if (bill) { state.billing = bill.dataset.billing; renderMembership(); return; }

      const choose = t.closest("[data-choose]");
      if (choose && !choose.disabled) { openPlanModal(choose.dataset.choose); return; }

      const tab = t.closest("[data-auth-tab]");
      if (tab) { setAuthTab(tab.dataset.authTab); clearErrors(); return; }

      if (t.closest("[data-close-modal]")) {
        const m = t.closest(".modal");
        if (m) closeModal(m.id);
        return;
      }
    });

    // Keyboard on photo cards
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        const open = $$(".modal.open");
        if (open.length) closeModal(open[open.length - 1].id);
        else closeMenu();
      }
      if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".card-photo")) {
        e.preventDefault(); openProfile(+e.target.dataset.view);
      }
    });

    // Footer safety link
    $("#footerSafety").addEventListener("click", function (e) {
      e.preventDefault();
      showPage("home");
      setTimeout(() => { const s = $("#safety"); if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
    });

    // Header scroll shadow
    const header = $("#siteHeader");
    window.addEventListener("scroll", () => header.classList.toggle("scrolled", window.scrollY > 10), { passive: true });

    // Menu
    $("#menuToggle").addEventListener("click", toggleMenu);

    // Filters
    $("#filterSearch").addEventListener("input", (e) => { state.filters.search = e.target.value; renderDiscover(); });
    $("#filterLocation").addEventListener("change", (e) => { state.filters.location = e.target.value; renderDiscover(); });
    $("#filterGender").addEventListener("change", (e) => { state.filters.gender = e.target.value; renderDiscover(); });
    $("#filterSort").addEventListener("change", (e) => { state.filters.sort = e.target.value; renderDiscover(); });
    ["#ageMin", "#ageMax"].forEach((s) => $(s).addEventListener("input", () => { updateRangeUI(); renderDiscover(); }));
    $("#resetFilters").addEventListener("click", resetFilters);
    $("#emptyReset").addEventListener("click", resetFilters);
    $("#filtersForm").addEventListener("submit", (e) => e.preventDefault());

    // Matches
    $("#clearMatches").addEventListener("click", () => {
      if (!state.likes.length) return;
      state.likes = [];
      store.set("likes", state.likes);
      syncLikeUI();
      toast("All matches cleared.", "", "♡");
    });

    // Profile modal like
    $("#pmLike").addEventListener("click", () => { if (viewingId !== null) toggleLike(viewingId); });

    // Forms
    $("#loginForm").addEventListener("submit", handleLogin);
    $("#signupForm").addEventListener("submit", handleSignup);
    $("#confirmPlan").addEventListener("click", confirmPlan);

    // Hash navigation (back/forward + direct links)
    window.addEventListener("hashchange", () => {
      const name = location.hash.replace("#", "");
      if (PAGES.includes(name) && name !== state.page) showPage(name, { silent: false });
    });
  }

  /* ---------- Init ---------- */
  function init() {
    $("#year").textContent = new Date().getFullYear();
    populateLocations();
    updateRangeUI();
    updateNavCount();
    updateAuthUI();
    updatePlanPill();
    bindEvents();
    const start = location.hash.replace("#", "");
    showPage(PAGES.includes(start) ? start : "home", { silent: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
