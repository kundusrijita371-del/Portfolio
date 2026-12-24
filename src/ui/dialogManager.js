import { PORTFOLIO_SECTIONS } from '../data/portfolioData.js';
import { SKILL_LOGOS } from './skillLogos.js';

export function createDialogManager(onNavigateStation) {
  const dialog = document.getElementById('station-dialog');
  const badgeEl = document.getElementById('dialog-badge');
  const titleEl = document.getElementById('dialog-title');
  const bodyEl = document.getElementById('dialog-body');
  const closeBtn = document.getElementById('dialog-close');

  closeBtn.addEventListener('click', () => dialog.close());

  // Fallback for browsers without <dialog closedby="any">
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    });
  }

  function renderBody(section) {
    switch (section.type) {
      case 'desktop':
        return `
          <div class="desktop-frame">
            <div class="desktop-topbar" aria-hidden="true">
              <span class="dt-dot dt-red"></span>
              <span class="dt-dot dt-yellow"></span>
              <span class="dt-dot dt-green"></span>
              <span class="dt-title">srijita-desktop — My Story.jpg</span>
            </div>
            <div class="desktop-screen">
              <img src="${section.image}" alt="Srijita's My Story pixel-art desktop collage showing her journey, things that define her, two sides of her, and what she is currently learning and building" class="desktop-img" />
            </div>
            <div class="desktop-taskbar" aria-hidden="true">
              <span>♡ Code &amp; Doodles OS</span>
              <span>Learning: DSA by CPP • Building: The Imposter</span>
            </div>
          </div>
        `;

      case 'home':
        return `
          <p class="dialog-lead">${section.lead}</p>
          <div class="cards-grid">
            <div class="doodle-card">
              <h2>Explore the 3D Room</h2>
              <p>Use <strong>WASD / Arrow keys</strong> or the <strong>D-Pad</strong> to move horizontally around the walls and vertically between the desk and upper gallery.</p>
            </div>
            <div class="doodle-card">
              <h2>Quick Jump</h2>
              <p>Click any object in the room—like the laptop, trophy, Polaroids, easel, or envelope—to inspect Srijita's work!</p>
            </div>
          </div>
          <div class="tag-row" style="margin-top: 16px;">
            <button type="button" class="btn-primary" data-jump="projects">Explore My Work →</button>
            <button type="button" class="btn-secondary" data-jump="about">About Me ♡</button>
          </div>
        `;

      case 'about':
        return `
          <div class="about-scrapbook">
            <div class="about-top-row">
              <div class="about-polaroid-col">
                <div class="about-polaroid">
                  <span class="washi-tape" aria-hidden="true"></span>
                  <div class="polaroid-frame">
                    <img src="${section.photo}" alt="Srijita smiling with glasses" class="polaroid-photo" />
                  </div>
                  <p class="polaroid-caption">↪ That's me! ♡</p>
                </div>
              </div>

              <div class="about-intro-col">
                <p class="about-greeting"><span class="name-highlight">${section.greeting}</span></p>
                <p class="dialog-lead">${section.lead}</p>
              </div>
            </div>

            <div class="interests-box">
              <h2 class="interests-banner">My Interests ♡</h2>
              <ul class="interests-grid" role="list">
                ${section.interests
                  .map(
                    (i) => `
                  <li class="interest-item">
                    <span class="interest-icon" aria-hidden="true">${i.icon}</span>
                    <span>${i.label}</span>
                  </li>
                `
                  )
                  .join('')}
              </ul>
            </div>

            <div class="about-bottom-row">
              <div class="sticky-note pink-note">
                <h2>${section.highlightsTitle}</h2>
                <ul class="note-list">
                  ${section.highlights.map((item) => `<li>${item}</li>`).join('')}
                </ul>
              </div>
              <div class="sticky-note cream-note">
                <span class="washi-tape small-tape" aria-hidden="true"></span>
                <p>${section.footerNote}</p>
              </div>
            </div>
          </div>
        `;

      case 'projects':
        return `
          <p class="dialog-lead">${section.lead}</p>
          <div class="cards-grid projects-grid">
            ${section.items
              .map(
                (p) => `
              <article class="doodle-card project-card">
                <h2>${p.name}</h2>
                <p class="project-subtitle">${p.desc}</p>
                <div class="tag-row">
                  ${p.tags.map((t) => `<span class="tag-chip">${t}</span>`).join('')}
                </div>
                <div class="project-actions">
                  <a href="${p.liveDemo}" target="_blank" rel="noreferrer" class="btn-primary project-link-btn">Live Demo ↗</a>
                  <a href="${p.repo}" target="_blank" rel="noreferrer" class="btn-secondary project-link-btn">GitHub Repo</a>
                  <button type="button" class="btn-secondary project-link-btn" data-open-project="${p.id}">Details</button>
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        `;

      case 'achievements':
        return `
          <p class="dialog-lead">${section.lead}</p>
          <h2 class="ach-section-heading">Major Milestones 🏆</h2>
          <div class="milestones-grid">
            ${section.milestones
              .map(
                (m) => `
              <button type="button" class="doodle-card milestone-card-btn" data-cert-id="${m.id}">
                <span class="milestone-badge">${m.icon} ${m.num}</span>
                <h2>${m.title}</h2>
                <p class="milestone-preview">${m.caption}</p>
                <span class="milestone-cta">View Certificate ↗</span>
              </button>
            `
              )
              .join('')}
          </div>

          <h2 class="ach-section-heading" style="margin-top: 22px;">Participation Certificates 📜</h2>
          <div class="milestones-grid">
            ${section.participations
              .map(
                (m) => `
              <button type="button" class="doodle-card milestone-card-btn participation-card-btn" data-cert-id="${m.id}">
                <span class="milestone-badge participation-badge">${m.icon} ${m.num}</span>
                <h2>${m.title}</h2>
                <p class="milestone-preview">${m.caption}</p>
                <span class="milestone-cta">View Certificate ↗</span>
              </button>
            `
              )
              .join('')}
          </div>

          <div id="cert-popup" class="cert-popup" hidden role="region" aria-live="polite">
            <div class="cert-popup-head">
              <strong id="cert-popup-title">Certificate</strong>
              <button type="button" id="cert-popup-close" class="marks-close-btn" aria-label="Close certificate">✕</button>
            </div>
            <img id="cert-popup-img" class="cert-img" src="" alt="" />
            <p id="cert-popup-caption" class="cert-caption"></p>
          </div>

          <div class="tag-row" style="margin-top: 16px;">
            ${section.pillars.map((p) => `<span class="tag-chip">📚 ${p}</span>`).join('')}
          </div>
        `;

      case 'skills':
        return `
          <p class="dialog-lead">${section.lead}</p>
          <div class="periodic-groups">
            ${section.groups
              .map(
                (g) => `
              <section class="periodic-section">
                <h2 class="periodic-cat">${g.category}</h2>
                <div class="periodic-grid">
                  ${g.elements
                    .map(
                      (el) => `
                    <div class="element-tile tone-${g.tone}">
                      <span class="el-num">${el.num}</span>
                      <div class="el-logo">${SKILL_LOGOS[el.sym] || ''}</div>
                      <strong class="el-name">${el.name}</strong>
                      <span class="el-sym">${el.sym}</span>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </section>
            `
              )
              .join('')}
          </div>
        `;

      case 'creative':
        return `
          <p class="dialog-lead">${section.lead}</p>
          <ul class="check-list">
            ${section.items.map((i) => `<li>${i}</li>`).join('')}
          </ul>
        `;

      case 'communities':
        return `
          <div class="ruled-page">
            <div class="ruled-holes" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span>
            </div>
            <div class="ruled-content">
              <p class="ruled-lead">${section.lead}</p>
              <ol class="ruled-list">
                ${section.items
                  .map(
                    (c, idx) => `
                  <li class="ruled-entry">
                    <span class="ruled-num">0${idx + 1}.</span>
                    <div class="ruled-text">
                      <div class="ruled-title-row">
                        <strong>${c.name}</strong>
                        ${
                          c.idCard
                            ? `<button type="button" class="id-card-btn" data-id-card="${c.idCard}" data-id-label="${c.idCardLabel || c.name}">See ID Card</button>`
                            : ''
                        }
                      </div>
                      <span>${c.tagline}</span>
                    </div>
                  </li>
                `
                  )
                  .join('')}
              </ol>
              <p class="ruled-footer">More connections, bigger dreams ♡</p>
            </div>
          </div>

          <div id="id-card-popup" class="id-card-popup" hidden role="region" aria-live="polite">
            <div class="id-card-popup-head">
              <strong id="id-card-popup-title">ID Card</strong>
              <button type="button" id="id-card-popup-close" class="marks-close-btn" aria-label="Close ID card">✕</button>
            </div>
            <img id="id-card-popup-img" class="id-card-img" src="" alt="" />
          </div>
        `;

      case 'memory':
        return `
          <p class="dialog-lead">${section.lead}</p>
          <div class="memory-polaroid-grid">
            ${section.polaroids
              .map(
                (p) => `
              <div class="memory-polaroid" style="transform: rotate(${p.tilt || '0deg'});">
                <span class="washi-tape small-tape" aria-hidden="true"></span>
                ${
                  p.photo
                    ? `<div class="memory-photo-frame"><img src="${p.photo}" alt="${p.caption}" class="memory-photo-img" /></div>`
                    : `<div class="polaroid-hollow memory-hollow" aria-label="Hollow Polaroid frame ${p.id}">
                        <span class="hollow-icon" aria-hidden="true">📷</span>
                        <span class="hollow-text">${p.note}</span>
                      </div>`
                }
                <p class="polaroid-caption">${p.caption}</p>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="tag-row" style="margin-top: 18px;">
            ${section.tags.map((t) => `<span class="tag-chip">${t}</span>`).join('')}
          </div>
        `;

      case 'contact':
        return `
          <div class="contact-broad-layout">
            <div class="contact-poster-card">
              <span class="washi-tape gingham-tape" aria-hidden="true"></span>
              <h2 class="poster-heading">Contact Me ♡</h2>
              <p class="poster-sub">${section.lead}</p>
              <hr class="poster-divider" />
              <ul class="contact-detail-list">
                ${section.links
                  .map(
                    (l) => `
                  <li>
                    <span class="c-icon" aria-hidden="true">${l.icon}</span>
                    <span class="c-label">${l.label}</span>
                    ${
                      l.href
                        ? `<a href="${l.href}" target="_blank" rel="noreferrer" class="c-val">${l.value}</a>`
                        : `<span class="c-val">${l.value}</span>`
                    }
                  </li>
                `
                  )
                  .join('')}
              </ul>
              <div class="poster-footer-badge">
                <span aria-hidden="true">🐱💤</span>
                <span class="cloud-pill">Drop a message! ♡</span>
              </div>
            </div>

            <form id="contact-form" class="contact-form broad-form">
              <h2 class="form-heading">Send a Note 💌</h2>
              <div>
                <label for="contact-name">Your Name</label>
                <input id="contact-name" name="name" type="text" autocomplete="name" required placeholder="Alex" />
              </div>
              <div>
                <label for="contact-msg">Your Message</label>
                <textarea id="contact-msg" name="message" rows="5" required placeholder="Let's connect, collaborate, or just have a chat!"></textarea>
              </div>
              <button type="submit" class="btn-primary">Send Message →</button>
              <p id="contact-status" class="form-status" role="status"></p>
            </form>
          </div>
        `;

      case 'academics':
        return `
          <div class="academic-parchment">
            <span class="washi-tape gingham-tape" aria-hidden="true"></span>
            <span class="push-pin pin-left" aria-hidden="true"></span>
            <span class="push-pin pin-right" aria-hidden="true"></span>

            <div class="parchment-head">
              <h2 class="parchment-title">${section.title}</h2>
              <p class="parchment-motto">${section.motto.replace('\n', '<br>')}</p>
            </div>

            <div class="roadmap-canvas">
              <svg class="winding-road-svg" viewBox="0 0 820 260" preserveAspectRatio="none" aria-hidden="true">
                <path d="M 35 155 C 145 155, 165 215, 290 205 C 405 195, 420 120, 520 125 C 625 130, 680 185, 765 130 C 815 98, 765 48, 635 58"
                  fill="none" stroke="#432c24" stroke-width="32" stroke-linecap="round" />
                <path d="M 35 155 C 145 155, 165 215, 290 205 C 405 195, 420 120, 520 125 C 625 130, 680 185, 765 130 C 815 98, 765 48, 635 58"
                  fill="none" stroke="#85746e" stroke-width="25" stroke-linecap="round" />
                <path d="M 35 155 C 145 155, 165 215, 290 205 C 405 195, 420 120, 520 125 C 625 130, 680 185, 765 130 C 815 98, 765 48, 635 58"
                  fill="none" stroke="#fff7ec" stroke-width="2.5" stroke-dasharray="10 10" stroke-linecap="round" />
              </svg>

              <div class="roadmap-stops-grid">
                ${section.milestones
                  .map(
                    (m, idx) => `
                  <button type="button" class="road-stop stop-${idx + 1} road-stop-btn" data-milestone="${m.id}" aria-label="View marks for ${m.title}">
                    <span class="stop-art" aria-hidden="true">${m.icon}</span>
                    <span class="stop-pill">
                      <strong>${m.title}</strong>
                      <span>${m.years}</span>
                    </span>
                    <span class="stop-place">${m.place}</span>
                    <span class="stop-caption">${m.desc}</span>
                    <span class="stop-tap-hint">Click for marks ↗</span>
                  </button>
                `
                  )
                  .join('')}

                <article class="road-stop stop-goals">
                  <div class="stop-art" aria-hidden="true">✨</div>
                  <div class="stop-pill future-more-pill">
                    <strong>${section.futureEndText}</strong>
                  </div>
                </article>
              </div>

              <!-- Small Marks Pop-up inside Academic Roadmap -->
              <div id="marks-popup" class="marks-popup" hidden role="region" aria-live="polite">
                <div class="marks-popup-head">
                  <strong id="marks-popup-title">Marks</strong>
                  <button type="button" id="marks-popup-close" class="marks-close-btn" aria-label="Close marks popup">✕</button>
                </div>
                <div id="marks-popup-tabs" class="marks-tabs" hidden></div>
                <ul id="marks-popup-list" class="marks-list"></ul>
              </div>
            </div>

            <div class="parchment-footer">
              <div class="cat-books-doodle" aria-hidden="true">🐱💤 📚</div>
              <div class="sticky-note pink-note excited-note">
                <span class="washi-tape small-tape" aria-hidden="true"></span>
                <p>${section.stickyNote.replace('\n', '<br>')}</p>
              </div>
            </div>
          </div>
        `;

      case 'coffee':
        return `
          <p class="dialog-lead">${section.lead}</p>
          <button type="button" class="btn-primary" data-jump="home">Go Back Home →</button>
        `;

      default:
        return `<p>${section.lead || ''}</p>`;
    }
  }

  function open(stationId) {
    if (stationId.startsWith('project-')) {
      const projId = stationId.replace('project-', '');
      const project = PORTFOLIO_SECTIONS.projects.items.find((p) => p.id === projId);
      if (!project) return;
      dialog.classList.add('dialog-wide');
      badgeEl.textContent = 'Projects Library';
      titleEl.textContent = project.name;
      bodyEl.innerHTML = `
        <p class="dialog-lead">${project.desc}</p>
        <div class="project-detail-paragraphs">
          ${project.paragraphs.map((para) => `<p>${para}</p>`).join('')}
        </div>
        <div class="tag-row" style="margin-top: 14px;">
          ${project.tags.map((t) => `<span class="tag-chip">${t}</span>`).join('')}
        </div>
        <div class="project-actions" style="margin-top: 18px;">
          <a href="${project.liveDemo}" target="_blank" rel="noreferrer" class="btn-primary project-link-btn">Live Demo ↗</a>
          <a href="${project.repo}" target="_blank" rel="noreferrer" class="btn-secondary project-link-btn">GitHub Repo</a>
          <button type="button" class="btn-secondary project-link-btn" data-open-all-projects>← All Projects</button>
        </div>
      `;
      bodyEl.querySelector('[data-open-all-projects]')?.addEventListener('click', () => {
        open('projects');
      });
      if (!dialog.open) dialog.showModal();
      return;
    }

    const section = PORTFOLIO_SECTIONS[stationId];
    if (!section) return;
    dialog.classList.toggle('dialog-wide', stationId === 'about' || stationId === 'projects');
    dialog.classList.toggle('dialog-broad', stationId === 'contact' || stationId === 'academics' || stationId === 'achievements');
    dialog.classList.toggle('dialog-fullscreen', stationId === 'memory' || stationId === 'desktop');
    badgeEl.textContent = section.badge;
    titleEl.textContent = section.title;
    bodyEl.innerHTML = renderBody(section);

    bodyEl.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        open(`project-${btn.dataset.openProject}`);
      });
    });

    const certPopup = bodyEl.querySelector('#cert-popup');
    if (certPopup) {
      const certTitle = bodyEl.querySelector('#cert-popup-title');
      const certImg = bodyEl.querySelector('#cert-popup-img');
      const certCaption = bodyEl.querySelector('#cert-popup-caption');
      const certClose = bodyEl.querySelector('#cert-popup-close');

      certClose.addEventListener('click', () => {
        certPopup.hidden = true;
      });

      bodyEl.querySelectorAll('[data-cert-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const allCerts = [
            ...PORTFOLIO_SECTIONS.achievements.milestones,
            ...PORTFOLIO_SECTIONS.achievements.participations,
          ];
          const ms = allCerts.find((m) => m.id === btn.dataset.certId);
          if (!ms) return;
          certTitle.textContent = `${ms.icon} ${ms.num} — ${ms.title}`;
          certImg.src = ms.cert;
          certImg.alt = `${ms.title} Certificate`;
          certCaption.textContent = ms.caption;
          certPopup.hidden = false;
          certPopup.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      });
    }

    const idPopup = bodyEl.querySelector('#id-card-popup');
    if (idPopup) {
      const idTitle = bodyEl.querySelector('#id-card-popup-title');
      const idImg = bodyEl.querySelector('#id-card-popup-img');
      const idClose = bodyEl.querySelector('#id-card-popup-close');

      idClose.addEventListener('click', () => {
        idPopup.hidden = true;
      });

      bodyEl.querySelectorAll('[data-id-card]').forEach((btn) => {
        btn.addEventListener('click', () => {
          idTitle.textContent = btn.dataset.idLabel;
          idImg.src = btn.dataset.idCard;
          idImg.alt = btn.dataset.idLabel;
          idPopup.hidden = false;
          idPopup.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      });
    }

    const marksPopup = bodyEl.querySelector('#marks-popup');
    if (marksPopup) {
      const marksTitle = bodyEl.querySelector('#marks-popup-title');
      const marksTabs = bodyEl.querySelector('#marks-popup-tabs');
      const marksList = bodyEl.querySelector('#marks-popup-list');
      const marksClose = bodyEl.querySelector('#marks-popup-close');

      marksClose.addEventListener('click', () => {
        marksPopup.hidden = true;
      });

      const renderMarksRows = (items) => {
        marksList.innerHTML = items
          .map((row) => `<li><span>${row.label}</span><strong>${row.value}</strong></li>`)
          .join('');
      };

      bodyEl.querySelectorAll('[data-milestone]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ms = PORTFOLIO_SECTIONS.academics.milestones.find(
            (m) => m.id === btn.dataset.milestone
          );
          if (!ms) return;
          marksTitle.textContent = ms.marksTitle;

          if (ms.tabs && ms.tabs.length > 0) {
            marksTabs.hidden = false;
            marksTabs.innerHTML = ms.tabs
              .map(
                (tab, i) =>
                  `<button type="button" class="marks-tab-btn ${i === 0 ? 'is-active' : ''}" data-tab-id="${tab.id}">${tab.label}</button>`
              )
              .join('');
            renderMarksRows(ms.tabs[0].items);

            marksTabs.querySelectorAll('.marks-tab-btn').forEach((tBtn) => {
              tBtn.addEventListener('click', () => {
                marksTabs.querySelectorAll('.marks-tab-btn').forEach((b) => b.classList.remove('is-active'));
                tBtn.classList.add('is-active');
                const chosen = ms.tabs.find((t) => t.id === tBtn.dataset.tabId);
                if (chosen) renderMarksRows(chosen.items);
              });
            });
          } else {
            marksTabs.hidden = true;
            marksTabs.innerHTML = '';
            renderMarksRows(ms.marks || []);
          }

          marksPopup.hidden = false;
        });
      });
    }

    bodyEl.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextId = btn.dataset.jump;
        dialog.close();
        onNavigateStation(nextId);
      });
    });

    const form = bodyEl.querySelector('#contact-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = form.querySelector('#contact-name').value.trim();
        const message = form.querySelector('#contact-msg').value.trim();
        const status = form.querySelector('#contact-status');

        // Instant optimistic feedback so the user never waits on mail relay latency
        status.textContent = `Sent to kundusrijita371@gmail.com! Thanks ${name || 'friend'} ♡`;
        form.reset();

        // Use FormData (no CORS preflight) with keepalive for faster background delivery
        const payload = new FormData();
        payload.append('name', name);
        payload.append('message', message);
        payload.append('_subject', `New Portfolio Note from ${name} ♡`);
        payload.append('_template', 'table');
        payload.append('_captcha', 'false');

        fetch('https://formsubmit.co/ajax/kundusrijita371@gmail.com', {
          method: 'POST',
          body: payload,
          keepalive: true,
        })
          .then((res) => {
            if (!res.ok) throw new Error('Request failed');
          })
          .catch(() => {
            const subject = encodeURIComponent(`Portfolio Note from ${name}`);
            const body = encodeURIComponent(message);
            window.location.href = `mailto:kundusrijita371@gmail.com?subject=${subject}&body=${body}`;
          });
      });
    }

    if (!dialog.open) {
      dialog.showModal();
    }
  }

  return { open };
}
