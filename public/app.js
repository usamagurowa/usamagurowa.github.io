/**
 * Portfolio Renderer, Project Filter, Theme Switcher, and GitHub Login Flow
 */

(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  // ---------- Crisp inline SVG icons for Social Handles ----------
  const ICONS = {
    github: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.3 9.4 7.87 10.92.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.08 11.08 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>`,
    linkedin: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.5 8.5h4V23h-4V8.5zm7.5 0h3.83v1.98h.05c.53-1.01 1.84-2.08 3.79-2.08 4.05 0 4.8 2.67 4.8 6.13V23h-4v-7.47c0-1.78-.03-4.07-2.48-4.07-2.48 0-2.86 1.94-2.86 3.94V23h-4V8.5z"/></svg>`,
    x: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`,
    youtube: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.57A3.01 3.01 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13C4.5 20.5 12 20.5 12 20.5s7.5 0 9.38-.57a3.01 3.01 0 0 0 2.12-2.13A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.75 15.5v-7l6.25 3.5-6.25 3.5z"/></svg>`,
    whatsapp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
    email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-10 6L2 7"></path></svg>`,
    external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`,
    code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
  };

  // ---------- Helpers ----------
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
  }

  // ---------- State ----------
  let activeCategory = "All";
  let serverOAuthReady = false;
  let currentGithubUser = null;
  let githubRepos = [];

  // ---------- 1. Render Profile, Hero & Single Picture ----------
  function renderProfile() {
    const p = data.profile;
    document.title = `${p.name} — ${p.role}`;
    $("brand-mark").textContent = p.brandMark;
    $("brand-name").textContent = p.name;
    $("hero-availability").textContent = p.availability;
    $("hero-name").textContent = p.name;
    $("hero-role").textContent = p.role;
    $("hero-tagline").textContent = p.tagline;
    $("hero-location").textContent = p.location;
    $("contact-email").textContent = p.email;
    $("footer-name").textContent = p.name;
    $("footer-year").textContent = new Date().getFullYear();
    const heroGh = $("hero-github-btn");
    if (heroGh && p.githubUrl) heroGh.href = p.githubUrl;

    const img = $("profile-picture");
    img.src = p.picture;
    img.alt = p.pictureAlt || `Portrait of ${p.name}`;

    // Hero quick social icons
    $("hero-socials").innerHTML = data.socials
      .map((s) => {
        const icon = ICONS[s.icon] || ICONS.external;
        const isExternal = !s.url.startsWith("mailto:");
        return `
          <a
            class="social-icon-link"
            href="${escapeHtml(s.url)}"
            ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""}
            aria-label="${escapeHtml(s.platform)}"
            title="${escapeHtml(s.platform)} (${escapeHtml(s.handle)})"
          >
            ${icon}
          </a>
        `;
      })
      .join("");
  }

  // ---------- 2. Render About Me ----------
  function renderAbout() {
    const a = data.about;
    $("about-heading").textContent = a.heading;
    $("about-paragraphs").innerHTML = a.paragraphs
      .map((para) => `<p>${escapeHtml(para)}</p>`)
      .join("");

    $("about-highlights").innerHTML = a.highlights
      .map(
        (h) => `
        <div class="stat-box">
          <span class="stat-value">${escapeHtml(h.value)}</span>
          <span class="stat-label">${escapeHtml(h.label)}</span>
        </div>
      `
      )
      .join("");

    $("about-details").innerHTML = a.details
      .map(
        (d) => `
        <div>
          <dt>${escapeHtml(d.label)}</dt>
          <dd>${escapeHtml(d.value)}</dd>
        </div>
      `
      )
      .join("");
  }

  // ---------- 3. Render Skills ----------
  function renderSkills() {
    $("skills-grid").innerHTML = data.skills
      .map(
        (group) => `
        <article class="card skill-card reveal">
          <h3>${escapeHtml(group.category)}</h3>
          <p class="skill-desc">${escapeHtml(group.description)}</p>
          <div class="skill-list">
            ${group.items
              .map(
                (item) => `
              <div>
                <div class="skill-row-head">
                  <span>${escapeHtml(item.name)}</span>
                  <span class="skill-pct">${Number(item.level) || 0}%</span>
                </div>
                <div class="skill-bar">
                  <div class="skill-fill" style="width: ${Math.min(100, Math.max(0, Number(item.level) || 0))}%"></div>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        </article>
      `
      )
      .join("");
    if (window.refresh3DTilt) window.refresh3DTilt();
  }

  // ---------- 4. Render Projects & Category Filters ----------
  function renderProjectFilters() {
    const categories = ["All", ...new Set(data.projects.map((p) => p.category))];
    if (currentGithubUser) {
      categories.push("GitHub Repos");
    }

    $("project-filters").innerHTML = categories
      .map(
        (cat) => `
        <button
          type="button"
          class="filter-tab ${cat === activeCategory ? "active" : ""}"
          data-category="${escapeHtml(cat)}"
          role="tab"
          aria-selected="${cat === activeCategory}"
        >
          ${escapeHtml(cat)}
        </button>
      `
      )
      .join("");

    $("project-filters").querySelectorAll(".filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.category;
        renderProjectFilters();
        renderProjects();
      });
    });
  }

  function renderProjects() {
    const grid = $("projects-grid");

    if (activeCategory === "GitHub Repos") {
      if (!githubRepos.length) {
        grid.innerHTML = `
          <article class="card">
            <h3>No public repositories found</h3>
            <p>Your connected GitHub account doesn't have public repositories yet, or GitHub API rate-limited this request.</p>
          </article>
        `;
        return;
      }

      grid.innerHTML = githubRepos
        .map(
          (repo) => `
          <article class="card project-card">
            <div>
              <div class="project-top">
                <span class="project-meta">${escapeHtml(repo.language || "Repository")} &middot; &starf; ${repo.stargazers_count ?? 0}</span>
                <span class="featured-pill">GitHub</span>
              </div>
              <h3>${escapeHtml(repo.name)}</h3>
              <p>${escapeHtml(repo.description || "No description provided on GitHub.")}</p>
              <div class="tech-tags">
                ${(repo.topics && repo.topics.length ? repo.topics.slice(0, 4) : [repo.language || "GitHub"])
                  .map((tag) => `<span class="tech-tag">${escapeHtml(tag)}</span>`)
                  .join("")}
              </div>
            </div>
            <div class="project-links">
              <a class="project-link" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">
                ${ICONS.code}<span>Source Code</span>
              </a>
              ${
                repo.homepage
                  ? `<a class="project-link" href="${escapeHtml(repo.homepage)}" target="_blank" rel="noopener noreferrer">${ICONS.external}<span>Live Demo</span></a>`
                  : ""
              }
            </div>
          </article>
        `
        )
        .join("");
      if (window.refresh3DTilt) window.refresh3DTilt();
      return;
    }

    const list =
      activeCategory === "All"
        ? data.projects
        : data.projects.filter((p) => p.category === activeCategory);

    grid.innerHTML = list
      .map(
        (proj) => `
        <article class="card project-card">
          <div>
            <div class="project-top">
              <span class="project-meta">${escapeHtml(proj.category)} &middot; ${escapeHtml(proj.year)}</span>
              ${proj.featured ? '<span class="featured-pill">Featured</span>' : ""}
            </div>
            <h3>${escapeHtml(proj.title)}</h3>
            <p>${escapeHtml(proj.description)}</p>
            <div class="tech-tags">
              ${proj.tech.map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join("")}
            </div>
          </div>
          <div class="project-links">
            ${
              proj.liveUrl
                ? `<a class="project-link" href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.external}<span>Live Demo</span></a>`
                : ""
            }
            ${
              proj.repoUrl
                ? `<a class="project-link" href="${escapeHtml(proj.repoUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.code}<span>GitHub Code</span></a>`
                : ""
            }
          </div>
        </article>
      `
      )
      .join("");
    if (window.refresh3DTilt) window.refresh3DTilt();
  }

  // ---------- 5. Render Social Handles ----------
  function renderSocials() {
    $("socials-grid").innerHTML = data.socials
      .map((s) => {
        const icon = ICONS[s.icon] || ICONS.external;
        const isExternal = !s.url.startsWith("mailto:");
        return `
          <a
            class="social-card reveal"
            href="${escapeHtml(s.url)}"
            ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""}
          >
            <div class="social-card-icon">${icon}</div>
            <div class="social-card-info">
              <strong>${escapeHtml(s.platform)}</strong>
              <span>${escapeHtml(s.handle)}</span>
            </div>
          </a>
        `;
      })
      .join("");
  }

  // ---------- 6. Theme & Mobile Nav & Copy Email ----------
  function initUIControls() {
    const savedTheme = localStorage.getItem("portfolio_theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      document.documentElement.setAttribute("data-theme", savedTheme);
    }

    $("theme-toggle").addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("portfolio_theme", next);
    });

    const mobileBtn = $("mobile-menu-btn");
    const navLinks = $("nav-links");
    mobileBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      mobileBtn.setAttribute("aria-expanded", String(open));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });

    $("copy-email-btn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(data.profile.email);
        showToast("Email copied to clipboard!");
      } catch {
        showToast(data.profile.email);
      }
    });
  }

  // ---------- 7. GitHub Login (Real OAuth + Instant Preview Fallback) ----------
  function updateAuthUI() {
    const loginBtn = $("github-login-btn");
    const userMenu = $("github-user-menu");
    const banner = $("github-session-banner");

    if (currentGithubUser) {
      loginBtn.classList.add("hidden");
      userMenu.classList.remove("hidden");
      banner.classList.remove("hidden");

      const avatar = currentGithubUser.avatar_url || data.profile.picture;
      $("user-avatar").src = avatar;
      $("user-handle").textContent = `@${currentGithubUser.login}`;
      $("dropdown-name").textContent = currentGithubUser.name || currentGithubUser.login;
      $("dropdown-meta").textContent =
        currentGithubUser.mode === "oauth"
          ? "Authenticated via GitHub OAuth"
          : `${currentGithubUser.public_repos ?? githubRepos.length} public repos`;
      $("dropdown-profile-link").href =
        currentGithubUser.html_url || `https://github.com/${currentGithubUser.login}`;

      $("banner-avatar").src = avatar;
      $("banner-title").textContent = `Signed in as @${currentGithubUser.login}`;
      $("banner-subtitle").textContent =
        currentGithubUser.bio || "Connected to GitHub — view live public repos in the Projects section.";
    } else {
      loginBtn.classList.remove("hidden");
      userMenu.classList.add("hidden");
      banner.classList.add("hidden");
      $("user-dropdown").classList.add("hidden");
      if (activeCategory === "GitHub Repos") {
        activeCategory = "All";
      }
    }

    renderProjectFilters();
    renderProjects();
  }

  async function fetchPublicRepos(username) {
    try {
      const res = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6`
      );
      if (!res.ok) return [];
      const repos = await res.json();
      return Array.isArray(repos) ? repos : [];
    } catch {
      return [];
    }
  }

  async function initGitHubAuth() {
    const modal = $("github-modal");
    const realOAuthLink = $("real-oauth-link");
    const errorEl = $("github-form-error");

    // 1. Check backend session if running on Node server
    if (window.location.protocol.startsWith("http")) {
      try {
        const res = await fetch("/api/auth/me", { credentials: "same-origin" });
        if (res.ok) {
          const payload = await res.json();
          serverOAuthReady = Boolean(payload.oauthConfigured);
          if (serverOAuthReady) {
            realOAuthLink.classList.remove("hidden");
          }
          if (payload.authenticated && payload.user) {
            currentGithubUser = { ...payload.user, mode: "oauth" };
            githubRepos = Array.isArray(payload.repos)
              ? payload.repos
              : await fetchPublicRepos(payload.user.login);
            updateAuthUI();
          }
        }
      } catch {
        // Static mode (opened directly without Node server) — fallback works automatically.
      }
    }

    // 2. Restore local preview session if not signed in via server OAuth
    if (!currentGithubUser) {
      const cached = localStorage.getItem("portfolio_github_user");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          currentGithubUser = parsed.user;
          githubRepos = parsed.repos || [];
          updateAuthUI();
        } catch {
          localStorage.removeItem("portfolio_github_user");
        }
      }
    }

    // Open login flow
    $("github-login-btn").addEventListener("click", () => {
      if (serverOAuthReady) {
        window.location.href = "/auth/github";
        return;
      }
      errorEl.classList.add("hidden");
      modal.classList.remove("hidden");
      $("github-username-input").focus();
    });

    const closeModal = () => modal.classList.add("hidden");
    $("modal-close-btn").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    // Connect by GitHub username (live GitHub API)
    $("github-connect-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const raw = $("github-username-input").value.trim().replace(/^@/, "");
      if (!raw) return;

      const submitBtn = $("github-connect-submit");
      submitBtn.disabled = true;
      submitBtn.textContent = "Connecting...";
      errorEl.classList.add("hidden");

      try {
        const res = await fetch(`https://api.github.com/users/${encodeURIComponent(raw)}`);
        if (!res.ok) {
          throw new Error(res.status === 404 ? `GitHub user "@${raw}" not found.` : "Could not reach GitHub API.");
        }
        const user = await res.json();
        const repos = await fetchPublicRepos(user.login);

        currentGithubUser = {
          login: user.login,
          name: user.name || user.login,
          avatar_url: user.avatar_url,
          html_url: user.html_url,
          bio: user.bio,
          public_repos: user.public_repos,
          mode: "preview",
        };
        githubRepos = repos;
        localStorage.setItem(
          "portfolio_github_user",
          JSON.stringify({ user: currentGithubUser, repos: githubRepos })
        );

        closeModal();
        updateAuthUI();
        showToast(`Signed in with GitHub as @${user.login}`);
      } catch (err) {
        errorEl.textContent = err.message || "Unable to sign in right now.";
        errorEl.classList.remove("hidden");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Continue with GitHub Username";
      }
    });

    // Demo GitHub Login
    $("github-demo-btn").addEventListener("click", () => {
      currentGithubUser = {
        login: "usamagurowa",
        name: data.profile.name,
        avatar_url: data.profile.picture,
        html_url: "https://github.com/usamagurowa",
        bio: "Preview GitHub session — ready for OAuth 2.0.",
        public_repos: 12,
        mode: "demo",
      };
      githubRepos = [
        {
          name: "developer-portfolio",
          description: "Personal portfolio with editable config, social handles, and GitHub OAuth login.",
          language: "JavaScript",
          stargazers_count: 14,
          topics: ["portfolio", "github-oauth", "nodejs"],
          html_url: "https://github.com/usamagurowa",
          homepage: "",
        },
        {
          name: "pulsetask-kanban",
          description: "Real-time team kanban board built with React, Node.js, and WebSockets.",
          language: "TypeScript",
          stargazers_count: 29,
          topics: ["react", "websockets", "fullstack"],
          html_url: "https://github.com/usamagurowa",
          homepage: "",
        },
      ];
      localStorage.setItem(
        "portfolio_github_user",
        JSON.stringify({ user: currentGithubUser, repos: githubRepos })
      );
      closeModal();
      updateAuthUI();
      showToast("Signed in with Demo GitHub account");
    });

    // User dropdown controls
    const pillBtn = $("user-pill-btn");
    const dropdown = $("user-dropdown");
    pillBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isHidden = dropdown.classList.toggle("hidden");
      pillBtn.setAttribute("aria-expanded", String(!isHidden));
    });
    document.addEventListener("click", () => {
      dropdown.classList.add("hidden");
      pillBtn.setAttribute("aria-expanded", "false");
    });

    const openGithubReposTab = () => {
      activeCategory = "GitHub Repos";
      renderProjectFilters();
      renderProjects();
      $("projects").scrollIntoView({ behavior: "smooth" });
    };

    $("dropdown-repos-btn").addEventListener("click", openGithubReposTab);
    $("banner-sync-btn").addEventListener("click", openGithubReposTab);

    // Sign Out
    $("github-logout-btn").addEventListener("click", async () => {
      if (currentGithubUser?.mode === "oauth") {
        try {
          await fetch("/auth/logout", { method: "POST", credentials: "same-origin" });
        } catch {
          // ignore
        }
      }
      localStorage.removeItem("portfolio_github_user");
      currentGithubUser = null;
      githubRepos = [];
      updateAuthUI();
      showToast("Signed out of GitHub");
    });

    // Check URL query feedback after OAuth redirect
    const params = new URLSearchParams(window.location.search);
    if (params.get("auth") === "success") {
      showToast("Signed in with GitHub!");
      window.history.replaceState({}, "", window.location.pathname);
    } else if (params.get("auth") === "error") {
      showToast("GitHub OAuth failed. Check your .env credentials.");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }

  // ---------- 8. Subtle Scroll Reveal ----------
  function initReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    elements.forEach((el) => observer.observe(el));
  }

  // ---------- Boot ----------
  renderProfile();
  renderAbout();
  renderSkills();
  renderProjectFilters();
  renderProjects();
  renderSocials();
  initUIControls();
  initGitHubAuth();
  initReveal();
  if (window.refresh3DTilt) window.refresh3DTilt();
})();
