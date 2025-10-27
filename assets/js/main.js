/**
 * Lightweight data loader for Drew's portfolio.
 * Pulls JSON directly so the site can stay 100% static (GitHub Pages friendly).
 */
(function () {
  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

  const SOCIAL_ORDER = ['email', 'linkedin', 'github'];
  const SOCIAL_LABELS = {
    email: 'Email',
    linkedin: 'LinkedIn',
    github: 'GitHub',
  };
  const HERO_ICONS = {
    email: '✉️',
    linkedin: 'in',
    github: '🐙',
  };

  const DEFAULT_PROFILE = {
    name: 'Drew Mutchnik',
    headline: 'Software Engineer • UIUC CS + Advertising',
    about: 'UIUC student and product-focused engineer. Experience across Salesforce platform engineering, data analytics, and community tooling. I enjoy building practical AI/IoT projects and shipping clean, maintainable software.',
    location: 'Champaign, IL',
    email: 'dmutchnik@gmail.com',
    headshot: 'images/headshot.jpg',
    contactMessage: "I love teaming up on pragmatic, user-centered software. Drop a note and let's build something great.",
    social: {
      linkedin: 'https://www.linkedin.com/in/drew-mutchnik-4a25b6288/',
      github: 'https://github.com/dmutchnik',
    },
    highlights: [
      'Design high-trust Salesforce and web experiences that combine thoughtful architecture with polished execution.',
      'Translate ambiguous requirements into clear plans, aligning technical contributors and business stakeholders.',
      'Lead with empathy and energy, keeping teams informed, motivated, and tracking toward outcomes.',
    ],
    skills: [
      'Java',
      'C',
      'C++',
      'Python',
      'Kotlin',
      'SQL',
      'Apex',
      'Salesforce LWC',
      'SOQL',
      'AWS Lambda',
      'AWS IoT Greengrass',
      'Docker',
      'Git',
      'React.js',
      'Vue.js',
      'Flask',
      'Data Analytics',
      'MQTT',
      'Raspberry Pi',
      'Spanish (proficient)',
    ],
    experience: [
      {
        company: 'Aleysian',
        role: 'Salesforce Technical Intern',
        location: 'Chicago, IL',
        start: 'Jun 2025',
        end: 'Present',
        logo: 'images/aleysian-logo.jpg',
        summary:
          'Staffed as a full-time developer on a major Salesforce transformation for a top U.S. university, improving CRM workflows and data quality. Built an AI-powered staffing agent; developed Apex triggers, Lightning Web Components, and metadata migrations to enhance scalability and reuse; contributed production-ready features and documentation supporting new client contracts.',
      },
      {
        company: 'BoreDM',
        role: 'Data Analytics Intern',
        location: 'Remote',
        start: 'Aug 2024',
        end: 'Sep 2024',
        logo: 'images/boredm.jpg',
        summary:
          'Processed and classified 1,000+ geotechnical borehole reports, transforming unstructured PDFs into model-ready datasets. Strengthened training data for AI models and improved labeling consistency; supported development of AI-driven analytics tooling.',
      },
      {
        company: 'TAMID Consulting Org (UIUC)',
        role: 'Project Manager',
        location: 'UIUC',
        start: 'Sep 2023',
        end: 'Present',
        logo: 'images/tamid.jpg',
        summary:
          'Led a team of six consultants partnering with a startup CEO on go-to-market and community growth initiatives. Built and deployed a custom Discord bot to reward activity, increasing engagement 70%+.',
      },
      {
        company: 'Camp Timberlane For Boys',
        role: 'Water Skiing Director, Senior Counselor',
        location: 'Woodruff, WI',
        start: 'Jun 2023',
        end: 'Aug 2023',
        logo: 'images/CampTimberlane-new-logo-white.jpg',
        summary:
          'Led waterfront programming and supervised campers; organized and coached water-skiing activities with a focus on safety and skill progression.',
      },
      {
        company: "Graeter's Ice Cream",
        role: 'Crew Member',
        location: 'Northbrook, IL',
        start: 'Nov 2021',
        end: 'Jan 2023',
        logo: 'images/graeters.jpg',
        summary:
          'Customer service, point-of-sale operations, and store upkeep in a fast-paced environment.',
      },
    ],
    projects: [
      {
        name: 'EchoPi Smart Home Assistant',
        description:
          'Modular web app integrating Spotify API, LED controls, and weather display using React and Flask. Deployed on Raspberry Pi with custom hardware interface and OLED screen.',
        link: '',
      },
      {
        name: 'AWS IoT Vehicle Emissions Lab',
        description:
          'Course project implementing AWS Lambda and IoT Greengrass for real-time CO2 emission data processing; enabled MQTT communication between Raspberry Pi and cloud services for edge-to-cloud analytics.',
        link: '',
      },
    ],
    education: [
      {
        school: 'University of Illinois Urbana-Champaign',
        degree: 'B.S., Computer Science + Advertising',
        start: 'Aug 2022',
        end: 'May 2026',
        location: 'Champaign, IL',
      },
      {
        school: 'Glenbrook North High School',
        degree: 'High School Diploma',
        start: '2018',
        end: '2022',
        location: 'Northbrook, IL',
      },
    ],
  };

  function setYear() {
    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function themeInit() {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem('theme');
    const toggle = $('#themeToggle');

    if (saved === 'light') {
      document.documentElement.classList.add('light');
      if (toggle) toggle.textContent = '🌙';
    } else if (saved === 'dark') {
      document.documentElement.classList.remove('light');
      if (toggle) toggle.textContent = '☀️';
    } else if (!prefersDark) {
      document.documentElement.classList.add('light');
      if (toggle) toggle.textContent = '🌙';
    } else if (toggle) {
      toggle.textContent = '☀️';
    }

    if (toggle) {
      toggle.addEventListener('click', () => {
        const isLight = document.documentElement.classList.toggle('light');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        toggle.textContent = isLight ? '🌙' : '☀️';
      });
    }
  }

  function resumeModalInit() {
    const modal = $('#resumeModal');
    const resumePath = './Mutchnik_Drew/Resume.pdf';
    const objectEl = $('#resumeObject');
    const openers = ['#openResume', '#resumeCta']
      .map((id) => $(id))
      .filter(Boolean);
    const closer = $('#closeResume');

    if (!modal) return;

    const openResume = () => {
      if (objectEl) objectEl.setAttribute('data', resumePath);
      try {
        modal.showModal();
      } catch (_) {
        window.open(resumePath, '_blank', 'noopener');
      }
    };

    openers.forEach((btn) => btn.addEventListener('click', openResume));
    if (closer) closer.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (event) => {
      if (event.target === modal) modal.close();
    });
  }

  function mergeProfile(data = {}) {
    const merged = {
      ...DEFAULT_PROFILE,
      ...data,
      social: {
        ...DEFAULT_PROFILE.social,
        ...(data.social || {}),
      },
    };
    merged.highlights = Array.isArray(data.highlights)
      ? [...data.highlights]
      : [...DEFAULT_PROFILE.highlights];
    merged.skills = Array.isArray(data.skills) ? [...data.skills] : [...DEFAULT_PROFILE.skills];
    merged.experience = Array.isArray(data.experience)
      ? data.experience.map((item) => ({ ...item }))
      : DEFAULT_PROFILE.experience.map((item) => ({ ...item }));
    merged.projects = Array.isArray(data.projects)
      ? data.projects.map((item) => ({ ...item }))
      : DEFAULT_PROFILE.projects.map((item) => ({ ...item }));
    merged.education = Array.isArray(data.education)
      ? data.education.map((item) => ({ ...item }))
      : DEFAULT_PROFILE.education.map((item) => ({ ...item }));
    merged.contactMessage =
      typeof data.contactMessage === 'string' && data.contactMessage.trim()
        ? data.contactMessage
        : DEFAULT_PROFILE.contactMessage;
    return merged;
  }

  function buildSocialMap(profile) {
    const map = new Map();
    if (profile.email) map.set('email', profile.email);
    Object.entries(profile.social || {}).forEach(([key, value]) => {
      if (value) map.set(key, value);
    });
    return map;
  }

  function getSocialHref(key, value) {
    if (!value) return '';
    if (key === 'email') return value.startsWith('mailto:') ? value : `mailto:${value}`;
    return value;
  }

  function externalAttrs(href) {
    return href && !href.startsWith('mailto:') && !href.startsWith('#')
      ? ' target="_blank" rel="noopener noreferrer"'
      : '';
  }

  function formatDateRange(start, end) {
    const safeStart = start || '';
    const safeEnd = end || 'Present';
    if (!safeStart && !safeEnd) return '';
    if (!safeStart) return safeEnd;
    return `${safeStart}${safeEnd ? ` – ${safeEnd}` : ''}`;
  }

  function renderHeroSocials(profile) {
    const container = $('#socials');
    if (!container) return;
    const map = buildSocialMap(profile);
    const keys = SOCIAL_ORDER.filter((key) => map.has(key));

    if (!keys.length) {
      container.innerHTML = '';
      container.style.display = 'none';
      return;
    }

    container.style.display = 'flex';
    container.innerHTML = keys
      .map((key) => {
        const href = getSocialHref(key, map.get(key));
        const icon = HERO_ICONS[key] || '🔗';
        const label = SOCIAL_LABELS[key] || key;
        return `<a class="btn btn-ghost" data-social="${key}" href="${href}"${externalAttrs(
          href,
        )}><span class="hero-social-icon" aria-hidden="true">${icon}</span><span>${label}</span></a>`;
      })
      .join('');
  }

  function renderFooterSocials(profile) {
    const footer = $('#footerSocials');
    if (!footer) return;
    const map = buildSocialMap(profile);
    const anchors = $$('[data-social]', footer);
    anchors.forEach((anchor) => {
      const key = anchor.dataset.social;
      const value = map.get(key);
      if (!value) {
        anchor.style.display = 'none';
        return;
      }
      const href = getSocialHref(key, value);
      anchor.href = href;
      anchor.style.display = '';
      if (href.startsWith('mailto:')) {
        anchor.removeAttribute('target');
        anchor.removeAttribute('rel');
      } else {
        anchor.setAttribute('target', '_blank');
        anchor.setAttribute('rel', 'noopener noreferrer');
      }
    });
  }

  function renderSkills(skills) {
    const list = $('#skills');
    if (!list) return;
    if (!Array.isArray(skills) || !skills.length) {
      list.innerHTML = '';
      return;
    }
    list.innerHTML = skills.map((skill) => `<li>${skill}</li>`).join('');
  }

  function renderHighlights(highlights) {
    const section = $('#highlights');
    const list = $('#highlightsList');
    if (!section || !list) return;

    if (!Array.isArray(highlights) || !highlights.length) {
      section.style.display = 'none';
      list.innerHTML = '';
      return;
    }

    section.style.display = '';
    list.innerHTML = highlights
      .map(
        (item) =>
          `<article class="highlight-card"><span class="highlight-icon" aria-hidden="true">★</span><p>${item}</p></article>`,
      )
      .join('');
  }

  function renderExperience(experience) {
    const container = $('#experienceList');
    if (!container) return;
    if (!Array.isArray(experience) || !experience.length) {
      container.innerHTML =
        '<p class="empty-state">Experience details are on the way. Check back soon.</p>';
      return;
    }
    container.innerHTML = experience
      .map((item) => {
        const range = formatDateRange(item.start, item.end);
        const metaParts = [range, item.location].filter(Boolean);
        const logo = item.logo
          ? `<div class="experience-card-logo"><img src="${item.logo}" alt="${item.company} logo" loading="lazy"></div>`
          : '';
        const meta = metaParts.length ? `<p class="sub">${metaParts.join(' • ')}</p>` : '';
        const summary = item.summary ? `<p>${item.summary}</p>` : '';
        return `<article class="card experience-card">
          <div class="experience-card-header">
            ${logo}
            <div class="experience-card-text">
              <h3>${item.role} • ${item.company}</h3>
              ${meta}
            </div>
          </div>
          ${summary}
        </article>`;
      })
      .join('');
  }

  function renderEducation(education) {
    const container = $('#educationList');
    const section = $('#education');
    if (!container || !section) return;

    if (!Array.isArray(education) || !education.length) {
      section.style.display = 'none';
      container.innerHTML = '';
      return;
    }

    section.style.display = '';
    container.innerHTML = education
      .map((item) => {
        const range = formatDateRange(item.start, item.end);
        const meta = [item.location, range].filter(Boolean).join(' • ');
        return `<article class="card card-vertical">
          <h3>${item.school}</h3>
          <p class="sub">${item.degree}</p>
          ${meta ? `<p class="sub">${meta}</p>` : ''}
        </article>`;
      })
      .join('');
  }

  function renderProjects(projects, github) {
    const grid = $('#projectsGrid');
    const more = $('#projectsMore');
    if (more) {
      if (github) {
        more.href = github;
        more.style.display = 'inline-flex';
      } else {
        more.style.display = 'none';
      }
    }
    if (!grid) return;
    if (!Array.isArray(projects) || !projects.length) {
      grid.innerHTML = '<p class="empty-state">Projects are coming soon.</p>';
      return;
    }
    grid.innerHTML = projects
      .map((project) => {
        const link = project.link ? `<a class="btn" href="${project.link}" target="_blank" rel="noopener">View</a>` : '';
        return `<article class="project">
          <h3>${project.name}</h3>
          <p>${project.description || ''}</p>
          ${link}
        </article>`;
      })
      .join('');
  }

  function renderContact(profile) {
    const links = $('#contactLinks');
    if (!links) return;
    const map = buildSocialMap(profile);
    let contactKeys = ['email', 'linkedin', 'github'].filter((key) => map.has(key));
    if (!contactKeys.length) {
      contactKeys = Array.from(map.keys()).slice(0, 2);
    }
    if (!contactKeys.length) {
      links.innerHTML = '';
      links.style.display = 'none';
      return;
    }
    links.style.display = 'flex';
    links.innerHTML = contactKeys
      .map((key, index) => {
        const href = getSocialHref(key, map.get(key));
        const classes = index === 0 ? 'btn btn-primary' : 'btn';
        return `<a class="${classes}" data-contact="${key}" href="${href}"${externalAttrs(
          href,
        )}>${SOCIAL_LABELS[key] || key}</a>`;
      })
      .join('');

    const pitch = $('#contactPitch');
    if (pitch) pitch.textContent = profile.contactMessage;
  }

  function applyProfile(rawData) {
    const profile = mergeProfile(rawData);

    const nameEl = $('#name');
    if (nameEl) nameEl.textContent = profile.name;
    const nameFooterEl = $('#nameFooter');
    if (nameFooterEl) nameFooterEl.textContent = profile.name;

    const headlineEl = $('#headline');
    if (headlineEl) headlineEl.textContent = profile.headline;

    const aboutEl = $('#aboutText');
    if (aboutEl) aboutEl.textContent = profile.about;

    const locationEl = $('#location');
    if (locationEl) {
      if (profile.location) {
        locationEl.textContent = profile.location;
        locationEl.style.display = '';
      } else {
        locationEl.textContent = '';
        locationEl.style.display = 'none';
      }
    }

    const headshot = $('#headshot');
    if (headshot && profile.headshot) headshot.src = profile.headshot;

    const contactCta = $('#contactCta');
    if (contactCta && profile.email) {
      const href = getSocialHref('email', profile.email);
      contactCta.href = href;
    }

    renderHeroSocials(profile);
    renderFooterSocials(profile);
    renderHighlights(profile.highlights);
    renderSkills(profile.skills);
    renderExperience(profile.experience);
    renderEducation(profile.education);
    renderProjects(profile.projects, profile.social.github);
    renderContact(profile);
  }

  async function loadProfile() {
    try {
      const url = new URL('data/profile.json', window.location.href);
      const response = await fetch(url.toString(), { cache: 'no-store' });
      if (!response.ok) throw new Error(`Failed to load profile.json (${response.status})`);
      const data = await response.json();
      applyProfile(data);
    } catch (error) {
      console.error('[profile] Falling back to default data', error);
      applyProfile(DEFAULT_PROFILE);
      const notice = document.createElement('div');
      notice.className = 'load-notice';
      notice.textContent = 'Unable to refresh profile data. Showing cached details.';
      const target = $('#main');
      if (target) target.prepend(notice);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    setYear();
    themeInit();
    resumeModalInit();
    applyProfile(DEFAULT_PROFILE);
    loadProfile();
  });
})();
