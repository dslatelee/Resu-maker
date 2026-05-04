/**
 * AI-generated with review for Resu-maker.
 * This file contains the client-side SPA behavior in vanilla JavaScript.
 */

const PERSONAL_INFO_DEFAULTS = {
  fullName: 'Bill Smith',
  email: 'bill.smith@vanderbilt.edu',
  phone: '(615) 555-0184',
  link1: 'linkedin.com/in/bill-smith',
  link2: 'github.com/billsmith'
};

const EDUCATION_DEFAULTS = {
  university: 'Vanderbilt University, Nashville, TN',
  degreeLevel: 'Bachelor of Science',
  degreeName: 'Computer Science',
  gpa: '3.82',
  includeInResume: true
};

const appState = {
  activeSection: 'personal-info',
  previewTheme: 'modern',
  personalInfo: { ...PERSONAL_INFO_DEFAULTS },
  statement: {
    text: 'Computer Science student at Vanderbilt University with hands-on experience building accessible web applications and campus-facing technical tools. Interested in software engineering internships focused on full-stack development and user-centered product work.'
  },
  education: { ...EDUCATION_DEFAULTS },
  experience: [],
  projects: [],
  skills: [],
  leadership: [],
  certifications: [],
  awards: [],
  deleted: {
    experience: [],
    projects: [],
    leadership: [],
    certifications: [],
    awards: [],
    skills: []
  },
  save: {
    inFlight: false
  },
  settings: {
    hasGeminiApiKey: false,
    geminiApiKeyInput: '',
    saveInFlight: false
  },
  ai: {
    activeKey: ''
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const exportPdfButton = document.getElementById('export-pdf-button');
  const saveResumeButton = document.getElementById('save-resume-button');
  const modernThemeButton = document.getElementById('theme-modern-button');
  const professionalThemeButton = document.getElementById('theme-standard-button');
  const sectionButtons = document.querySelectorAll('[data-section]');

  if (exportPdfButton) {
    exportPdfButton.addEventListener('click', handleExportPdfClick);
  }

  if (saveResumeButton) {
    saveResumeButton.addEventListener('click', handleSaveResume);
  }

  if (modernThemeButton) {
    modernThemeButton.addEventListener('click', () => setPreviewTheme('modern'));
  }

  if (professionalThemeButton) {
    professionalThemeButton.addEventListener('click', () => setPreviewTheme('professional'));
  }

  sectionButtons.forEach((button) => {
    button.addEventListener('click', () => setActiveSection(button.dataset.section));
  });

  window.addEventListener('resize', adjustPreviewScale);

  updateSectionButtons();
  updateThemeButtons();
  updateSaveButton();
  updateActiveSectionLabel();
  renderActiveSection();
  updateResumePreview();

  fetchAllResumeData();
});

async function fetchAllResumeData() {
  await Promise.all([
    fetchProfile(),
    fetchExperience(),
    fetchSkills(),
    fetchEducation(),
    fetchProjects(),
    fetchLeadership(),
    fetchCertifications(),
    fetchAwards(),
    fetchSettings()
  ]);

  renderActiveSection();
  updateResumePreview();
}

async function fetchProfile() {
  try {
    const response = await fetch('/api/profile');

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const rows = await response.json();
    const profile = rows[0];

    if (profile) {
      appState.personalInfo = {
        fullName: profile.full_name || PERSONAL_INFO_DEFAULTS.fullName,
        email: profile.email || PERSONAL_INFO_DEFAULTS.email,
        phone: profile.phone || PERSONAL_INFO_DEFAULTS.phone,
        link1: profile.link_1 || PERSONAL_INFO_DEFAULTS.link1,
        link2: profile.link_2 || PERSONAL_INFO_DEFAULTS.link2
      };
      appState.statement.text = profile.professional_statement || appState.statement.text;
    }
  } catch (error) {
    console.error('Unable to load profile:', error);
  }
}

async function fetchExperience() {
  try {
    const response = await fetch('/api/jobs');

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const rows = await response.json();
    appState.experience = rows.map(normalizeExperienceRow);
  } catch (error) {
    console.error('Unable to load professional experience:', error);
  }
}

async function fetchSkills() {
  try {
    const response = await fetch('/api/skills');

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const rows = await response.json();
    appState.skills = normalizeSkillRows(rows);
  } catch (error) {
    console.error('Unable to load skills:', error);
  }
}

async function fetchEducation() {
  try {
    const response = await fetch('/api/education');

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const rows = await response.json();

    if (rows[0]) {
      appState.education = normalizeEducationRow(rows[0]);
    }
  } catch (error) {
    console.error('Unable to load education:', error);
  }
}

async function fetchProjects() {
  try {
    const response = await fetch('/api/projects');

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const rows = await response.json();
    appState.projects = rows.map(normalizeProjectRow);
  } catch (error) {
    console.error('Unable to load technical projects:', error);
  }
}

async function fetchLeadership() {
  try {
    const response = await fetch('/api/leadership');

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const rows = await response.json();
    appState.leadership = rows.map(normalizeLeadershipRow);
  } catch (error) {
    console.error('Unable to load leadership experience:', error);
  }
}

async function fetchCertifications() {
  try {
    const response = await fetch('/api/certifications');

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const rows = await response.json();
    appState.certifications = rows.map(normalizeCertificationRow);
  } catch (error) {
    console.error('Unable to load certifications:', error);
  }
}

async function fetchAwards() {
  try {
    const response = await fetch('/api/awards');

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const rows = await response.json();
    appState.awards = rows.map(normalizeAwardRow);
  } catch (error) {
    console.error('Unable to load awards:', error);
  }
}

async function fetchSettings() {
  try {
    const response = await fetch('/api/settings');

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const [settings] = await response.json();
    appState.settings.hasGeminiApiKey = Boolean(settings?.has_gemini_api_key);
  } catch (error) {
    console.error('Unable to load settings:', error);
  }
}

function setActiveSection(sectionName) {
  appState.activeSection = sectionName;
  updateSectionButtons();
  updateSaveButton();
  updateActiveSectionLabel();
  renderActiveSection();
}

function setPreviewTheme(themeName) {
  appState.previewTheme = themeName;
  updateThemeButtons();
  updateResumePreview();
}

function updateSectionButtons() {
  const sectionButtons = document.querySelectorAll('[data-section]');

  sectionButtons.forEach((button) => {
    const isActive = button.dataset.section === appState.activeSection;

    button.classList.toggle('btn-primary', isActive);
    button.classList.toggle('btn-outline-primary', !isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

function updateThemeButtons() {
  const modernThemeButton = document.getElementById('theme-modern-button');
  const professionalThemeButton = document.getElementById('theme-standard-button');
  const modernSelected = appState.previewTheme === 'modern';

  if (modernThemeButton) {
    modernThemeButton.classList.toggle('btn-light', modernSelected);
    modernThemeButton.classList.toggle('btn-outline-light', !modernSelected);
    modernThemeButton.setAttribute('aria-pressed', String(modernSelected));
  }

  if (professionalThemeButton) {
    professionalThemeButton.classList.toggle('btn-light', !modernSelected);
    professionalThemeButton.classList.toggle('btn-outline-light', modernSelected);
    professionalThemeButton.setAttribute('aria-pressed', String(!modernSelected));
  }
}

function updateSaveButton() {
  const saveResumeButton = document.getElementById('save-resume-button');

  if (!saveResumeButton) {
    return;
  }

  saveResumeButton.disabled = appState.save.inFlight;
  saveResumeButton.textContent = appState.save.inFlight ? 'Saving...' : 'Save Resume';
}

function updateActiveSectionLabel() {
  const activeSectionLabel = document.getElementById('active-section-label');

  if (!activeSectionLabel) {
    return;
  }

  const labels = {
    'personal-info': 'Personal Info',
    statement: 'Professional Statement',
    education: 'Education',
    experience: 'Professional Experience',
    projects: 'Technical Projects',
    skills: 'Skills',
    leadership: 'Leadership & Volunteer',
    certifications: 'Certifications',
    awards: 'Awards',
    settings: 'Settings'
  };

  activeSectionLabel.textContent = labels[appState.activeSection] || 'Editor';
}

function renderActiveSection() {
  const container = document.getElementById('dynamic-form-container');

  if (!container) {
    return;
  }

  switch (appState.activeSection) {
    case 'personal-info':
      renderPersonalInfoSection(container);
      return;
    case 'statement':
      renderStatementSection(container);
      return;
    case 'education':
      renderEducationSection(container);
      return;
    case 'experience':
      renderExperienceSection(container);
      return;
    case 'projects':
      renderProjectsSection(container);
      return;
    case 'skills':
      renderSkillsSection(container);
      return;
    case 'leadership':
      renderLeadershipSection(container);
      return;
    case 'certifications':
      renderCertificationsSection(container);
      return;
    case 'awards':
      renderAwardsSection(container);
      return;
    default:
      renderSettingsSection(container);
  }
}

function renderPersonalInfoSection(container) {
  const { personalInfo } = appState;

  container.innerHTML = `
    <form id="personal-info-form" novalidate>
      <div class="row g-3">
        <div class="col-12">
          <p class="text-body-secondary mb-0">
            Add the contact details you want employers to see at the top of your resume. You can use the link fields for sites like LinkedIn or GitHub, or replace one of them with a mailing address if that fits your resume better.
          </p>
        </div>
        <div class="col-12">
          <label for="full-name" class="form-label">Name</label>
          <input id="full-name" name="fullName" type="text" class="form-control" value="${escapeHtml(personalInfo.fullName)}" aria-label="Name">
        </div>
        <div class="col-12 col-lg-6">
          <label for="email" class="form-label">Email</label>
          <input id="email" name="email" type="email" class="form-control" value="${escapeHtml(personalInfo.email)}" aria-label="Email">
        </div>
        <div class="col-12 col-lg-6">
          <label for="phone" class="form-label">Phone</label>
          <input id="phone" name="phone" type="tel" class="form-control" value="${escapeHtml(personalInfo.phone)}" aria-label="Phone">
        </div>
        <div class="col-12 col-lg-6">
          <label for="link1" class="form-label">Link 1</label>
          <input id="link1" name="link1" type="text" class="form-control" value="${escapeHtml(personalInfo.link1)}" aria-label="Link 1">
        </div>
        <div class="col-12 col-lg-6">
          <label for="link2" class="form-label">Link 2</label>
          <input id="link2" name="link2" type="text" class="form-control" value="${escapeHtml(personalInfo.link2)}" aria-label="Link 2">
        </div>
      </div>
    </form>
  `;

  const form = document.getElementById('personal-info-form');

  if (form) {
    form.addEventListener('input', handlePersonalInfoInput);
  }
}

function renderStatementSection(container) {
  container.innerHTML = `
    <form id="statement-form" novalidate>
      <div class="row g-3">
        <div class="col-12">
          <p class="text-body-secondary mb-0">
            Keep this short, punchy, descriptive, and focused on the goal you want the resume to support.
          </p>
        </div>
        <div class="col-12">
          <label for="statement-text" class="form-label">Professional Statement</label>
          <textarea id="statement-text" name="statement" class="form-control" rows="6" aria-label="Professional statement">${escapeHtml(appState.statement.text)}</textarea>
        </div>
        <div class="col-12 d-flex flex-column flex-sm-row align-items-sm-center gap-3">
          <button id="ai-statement-button" type="button" class="btn btn-info" aria-label="Generate professional statement with AI" ${isAiBusy('statement') ? 'disabled' : ''}>
            ${isAiBusy('statement') ? 'Generating Statement...' : 'Suggest Statement with AI'}
          </button>
          <p class="mb-0 text-body-secondary small">
            Gemini will sharpen tone, clarity, and goal focus.
          </p>
        </div>
      </div>
    </form>
  `;

  const form = document.getElementById('statement-form');
  const button = document.getElementById('ai-statement-button');

  if (form) {
    form.addEventListener('input', handleStatementInput);
  }

  if (button) {
    button.addEventListener('click', handleAiStatementSuggestion);
  }
}

function renderEducationSection(container) {
  const { education } = appState;

  container.innerHTML = `
    <form id="education-form" novalidate>
      <div class="row g-3">
        <div class="col-12">
          <div class="form-check">
            <input
              id="education-include-in-resume"
              name="includeInResume"
              type="checkbox"
              class="form-check-input"
              ${education.includeInResume ? 'checked' : ''}
              aria-label="Include education in resume"
            >
            <label for="education-include-in-resume" class="form-check-label">Include in Resume</label>
          </div>
        </div>
        <div class="col-12">
          <label for="education-university" class="form-label">University Name</label>
          <input id="education-university" name="university" type="text" class="form-control" value="${escapeHtml(education.university)}" aria-label="University name">
        </div>
        <div class="col-12 col-lg-6">
          <label for="education-degree-level" class="form-label">Degree Level</label>
          <input id="education-degree-level" name="degreeLevel" type="text" class="form-control" value="${escapeHtml(education.degreeLevel)}" aria-label="Degree level">
        </div>
        <div class="col-12 col-lg-6">
          <label for="education-degree-name" class="form-label">Degree Name</label>
          <input id="education-degree-name" name="degreeName" type="text" class="form-control" value="${escapeHtml(education.degreeName)}" aria-label="Degree name">
        </div>
        <div class="col-12 col-lg-4">
          <label for="education-gpa" class="form-label">GPA (Optional)</label>
          <input id="education-gpa" name="gpa" type="text" class="form-control" value="${escapeHtml(education.gpa)}" aria-label="GPA">
        </div>
      </div>
    </form>
  `;

  const form = document.getElementById('education-form');

  if (form) {
    form.addEventListener('input', handleEducationInput);
  }
}

function renderExperienceSection(container) {
  renderCollectionSection(container, {
    heading: 'Professional Experience',
    description: 'Add responsibilities as separate bullet points so you can include or exclude each one individually.',
    collection: 'experience',
    addLabel: 'Add Job',
    emptyMessage: 'Add your first professional experience entry.'
  });
}

function renderProjectsSection(container) {
  renderCollectionSection(container, {
    heading: 'Technical Projects',
    description: 'Add project details as separate bullet points so you can choose exactly which ones appear in the resume.',
    collection: 'projects',
    addLabel: 'Add Project',
    emptyMessage: 'Add your first technical project.'
  });
}

function renderSkillsSection(container) {
  const rowsMarkup = appState.skills.length > 0
    ? appState.skills.map((row, index) => createSkillLineMarkup(row, index)).join('')
    : createEmptyMessage('Add a skill line or ask AI to suggest categories and skills.');

  container.innerHTML = `
    <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
      <div>
        <h3 class="h6 mb-1">Skills</h3>
        <p class="mb-0 text-body-secondary">
          Each row is a category line. Category is optional, and skills should be entered as comma-separated values.
        </p>
      </div>
      <div class="d-flex flex-column flex-sm-row gap-2">
        <button id="ai-skills-button" type="button" class="btn btn-info" aria-label="Suggest skills with AI" ${isAiBusy('skills') ? 'disabled' : ''}>
          ${isAiBusy('skills') ? 'Suggesting Skills...' : 'Suggest Skills with AI'}
        </button>
        <button id="add-skill-row-button" type="button" class="btn btn-outline-primary" aria-label="Add skill row">
          Add Skill Line
        </button>
      </div>
    </div>
    <form id="skills-form" novalidate>
      <div class="d-grid gap-3">${rowsMarkup}</div>
    </form>
  `;

  const form = document.getElementById('skills-form');
  const addButton = document.getElementById('add-skill-row-button');
  const aiButton = document.getElementById('ai-skills-button');

  if (form) {
    form.addEventListener('input', handleCollectionInput);
    form.addEventListener('click', handleCollectionButtonClick);
  }

  if (addButton) {
    addButton.addEventListener('click', () => addCollectionEntry('skills'));
  }

  if (aiButton) {
    aiButton.addEventListener('click', handleAiSkillsSuggestion);
  }
}

function renderLeadershipSection(container) {
  renderCollectionSection(container, {
    heading: 'Leadership & Volunteer Experience',
    description: 'Each description textarea treats every new line as a separate bullet point.',
    collection: 'leadership',
    addLabel: 'Add Entry',
    emptyMessage: 'Add leadership or volunteer entries if they strengthen the resume.'
  });
}

function renderCertificationsSection(container) {
  renderCollectionSection(container, {
    heading: 'Certifications',
    description: 'Add certifications and choose which ones to include in the resume.',
    collection: 'certifications',
    addLabel: 'Add Certification',
    emptyMessage: 'Add certifications that strengthen this resume.'
  });
}

function renderAwardsSection(container) {
  renderCollectionSection(container, {
    heading: 'Awards',
    description: 'Add awards and recognition entries, then choose which ones to include.',
    collection: 'awards',
    addLabel: 'Add Award',
    emptyMessage: 'Add awards or honors you may want to show on this resume.'
  });
}

function renderCollectionSection(container, config) {
  const rows = appState[config.collection];
  const markup = rows.length > 0
    ? rows.map((entry, index) => createCollectionEntryMarkup(config.collection, entry, index)).join('')
    : createEmptyMessage(config.emptyMessage);

  container.innerHTML = `
    <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
      <div>
        <h3 class="h6 mb-1">${config.heading}</h3>
        <p class="mb-0 text-body-secondary">${config.description}</p>
      </div>
      <button id="add-${config.collection}-button" type="button" class="btn btn-outline-primary" aria-label="${config.addLabel}">
        ${config.addLabel}
      </button>
    </div>
    <form id="${config.collection}-form" novalidate>
      <div class="d-grid gap-3">${markup}</div>
    </form>
  `;

  const form = document.getElementById(`${config.collection}-form`);
  const addButton = document.getElementById(`add-${config.collection}-button`);

  if (form) {
    form.addEventListener('input', handleCollectionInput);
    form.addEventListener('click', handleCollectionButtonClick);
  }

  if (addButton) {
    addButton.addEventListener('click', () => addCollectionEntry(config.collection));
  }
}

function renderSettingsSection(container) {
  const { settings } = appState;

  container.innerHTML = `
    <form id="settings-form" novalidate>
      <div class="row g-3">
        <div class="col-12">
          <h3 class="h6 mb-1">AI Settings</h3>
          <p class="mb-0 text-body-secondary">
            Save your Gemini API key here to power AI suggestions throughout the editor.
          </p>
        </div>
        <div class="col-12">
          <div class="alert ${settings.hasGeminiApiKey ? 'alert-success' : 'alert-secondary'} mb-0" role="status">
            ${settings.hasGeminiApiKey
              ? 'A Gemini API key is currently saved for this project.'
              : 'No Gemini API key is currently saved in project settings.'}
          </div>
        </div>
        <div class="col-12">
          <label for="gemini-api-key" class="form-label">Gemini API Key</label>
          <input id="gemini-api-key" name="geminiApiKeyInput" type="password" class="form-control" value="${escapeHtml(settings.geminiApiKeyInput)}" placeholder="Paste a Gemini API key to save or replace it" aria-label="Gemini API key">
        </div>
        <div class="col-12 d-flex flex-column flex-sm-row gap-2">
          <button id="save-settings-button" type="submit" class="btn btn-primary" aria-label="Save Gemini API key" ${settings.saveInFlight ? 'disabled' : ''}>
            ${settings.saveInFlight ? 'Saving...' : 'Save Gemini Key'}
          </button>
          <button id="clear-settings-button" type="button" class="btn btn-outline-secondary" aria-label="Clear Gemini API key" ${settings.saveInFlight ? 'disabled' : ''}>
            Clear Saved Key
          </button>
          <button id="credits-button" type="button" class="btn btn-outline-info" aria-label="Show credits and attribution">
            Credits & Attribution
          </button>
        </div>
      </div>
    </form>
  `;

  const form = document.getElementById('settings-form');
  const clearButton = document.getElementById('clear-settings-button');
  const creditsButton = document.getElementById('credits-button');

  if (form) {
    form.addEventListener('input', handleSettingsInput);
    form.addEventListener('submit', handleSettingsSave);
  }

  if (clearButton) {
    clearButton.addEventListener('click', handleSettingsClear);
  }

  if (creditsButton) {
    creditsButton.addEventListener('click', showCreditsAttribution);
  }
}

function handlePersonalInfoInput(event) {
  const { name, value } = event.target;

  if (!Object.hasOwn(appState.personalInfo, name)) {
    return;
  }

  appState.personalInfo[name] = value.trim() || PERSONAL_INFO_DEFAULTS[name];
  updateResumePreview();
}

function handleStatementInput(event) {
  if (event.target.name !== 'statement') {
    return;
  }

  appState.statement.text = event.target.value.trim() || 'Add a concise professional statement.';
  updateResumePreview();
}

function handleEducationInput(event) {
  const { name, value, type, checked } = event.target;

  if (!Object.hasOwn(appState.education, name)) {
    return;
  }

  appState.education[name] = type === 'checkbox' ? checked : value;
  updateResumePreview();
}

function handleCollectionInput(event) {
  const { collection, index, field, bulletIndex } = event.target.dataset;
  const { type, checked, value } = event.target;

  if (!collection || index === undefined || !field) {
    return;
  }

  const entry = appState[collection]?.[Number(index)];

  if (!entry) {
    return;
  }

  if (bulletIndex !== undefined) {
    const bullet = entry.bullets?.[Number(bulletIndex)];

    if (!bullet) {
      return;
    }

    bullet[field] = type === 'checkbox' ? checked : value;
    updateResumePreview();
    return;
  }

  entry[field] = type === 'checkbox' ? checked : value;
  updateResumePreview();
}

function handleCollectionButtonClick(event) {
  const button = event.target.closest('[data-action]');

  if (!button) {
    return;
  }

  const { action, collection, index } = button.dataset;
  const targetIndex = Number(index);

  if (action === 'remove') {
    removeCollectionEntry(collection, targetIndex);
    return;
  }

  if (action === 'add-bullet') {
    addBulletToEntry(collection, targetIndex);
    return;
  }

  if (action === 'remove-bullet') {
    removeBulletFromEntry(collection, targetIndex, Number(button.dataset.bulletIndex));
    return;
  }

  if (action === 'ai-polish') {
    handleAiPolishCollectionEntry(collection, targetIndex);
  }
}

function handleSettingsInput(event) {
  if (event.target.name === 'geminiApiKeyInput') {
    appState.settings.geminiApiKeyInput = event.target.value;
  }
}

async function handleSettingsSave(event) {
  event.preventDefault();

  if (appState.settings.saveInFlight) {
    return;
  }

  appState.settings.saveInFlight = true;
  renderActiveSection();

  try {
    const response = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gemini_api_key: appState.settings.geminiApiKeyInput
      })
    });
    const payload = await parseJsonResponse(response);

    if (!response.ok) {
      throw new Error(payload.error || 'Unable to save settings.');
    }

    appState.settings.hasGeminiApiKey = Boolean(appState.settings.geminiApiKeyInput.trim());
    appState.settings.geminiApiKeyInput = '';
    await showMessage('Settings Saved', payload.message, 'success');
  } catch (error) {
    await showMessage('Settings Unavailable', error.message, 'error');
  } finally {
    appState.settings.saveInFlight = false;
    renderActiveSection();
  }
}

async function handleSettingsClear() {
  if (appState.settings.saveInFlight) {
    return;
  }

  const shouldClear = await confirmAction(
    'Clear Saved Gemini Key?',
    'This will remove the Gemini API key stored in project settings.'
  );

  if (!shouldClear) {
    return;
  }

  appState.settings.saveInFlight = true;
  renderActiveSection();

  try {
    const response = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gemini_api_key: ''
      })
    });
    const payload = await parseJsonResponse(response);

    if (!response.ok) {
      throw new Error(payload.error || 'Unable to clear settings.');
    }

    appState.settings.hasGeminiApiKey = false;
    appState.settings.geminiApiKeyInput = '';
    await showMessage('Settings Updated', payload.message, 'success');
  } catch (error) {
    await showMessage('Settings Unavailable', error.message, 'error');
  } finally {
    appState.settings.saveInFlight = false;
    renderActiveSection();
  }
}

async function handleSaveResume() {
  if (appState.save.inFlight) {
    return;
  }

  appState.save.inFlight = true;
  updateSaveButton();

  try {
    await saveJson('/api/profile', 'PUT', {
      full_name: appState.personalInfo.fullName,
      email: appState.personalInfo.email,
      phone: appState.personalInfo.phone,
      link_1: appState.personalInfo.link1,
      link_2: appState.personalInfo.link2,
      professional_statement: appState.statement.text
    });

    await syncEducationRecord();
    await syncCollectionRecords('jobs', appState.experience, buildJobPayload, appState.deleted.experience);
    await syncCollectionRecords('projects', appState.projects, buildProjectPayload, appState.deleted.projects);
    await syncSkillsRecords();
    await syncCollectionRecords('leadership', appState.leadership, buildLeadershipPayload, appState.deleted.leadership);
    await syncCollectionRecords('certifications', appState.certifications, buildCertificationPayload, appState.deleted.certifications);
    await syncCollectionRecords('awards', appState.awards, buildAwardPayload, appState.deleted.awards);

    resetDeletedState();
    await fetchAllResumeData();

    await showMessage('Resume Saved', 'Resume data was saved successfully.', 'success');
  } catch (error) {
    console.error('Saving resume failed:', error);
    await showMessage('Save Failed', error.message, 'error');
  } finally {
    appState.save.inFlight = false;
    updateSaveButton();
  }
}

async function handleAiStatementSuggestion() {
  if (isAiBusy('statement')) {
    return;
  }

  await withAiBusy('statement', async () => {
    const payload = await requestAiSuggestion(buildStatementPrompt());
    const shouldApply = await showSuggestionModal(payload.suggestion, payload.model, 'Apply AI Statement?');

    if (shouldApply) {
      appState.statement.text = payload.suggestion;
      updateResumePreview();
      renderActiveSection();
    }
  });
}

async function handleAiPolishCollectionEntry(collection, index) {
  if (isAiBusy(collection)) {
    return;
  }

  const entry = appState[collection]?.[index];

  if (!entry) {
    return;
  }

  await withAiBusy(collection, async () => {
    const payload = await requestAiSuggestion(buildCollectionPrompt(collection, entry));
    const shouldApply = await showSuggestionModal(payload.suggestion, payload.model, 'Apply AI Rewrite?');

    if (shouldApply) {
      if (Array.isArray(entry.bullets)) {
        entry.bullets = splitIntoBulletObjects(payload.suggestion, true);
      } else {
        entry.description = normalizeBulletText(payload.suggestion);
      }
      updateResumePreview();
      renderActiveSection();
    }
  });
}

async function handleAiSkillsSuggestion() {
  if (isAiBusy('skills')) {
    return;
  }

  await withAiBusy('skills', async () => {
    const payload = await requestAiSuggestion(buildSkillsPrompt());
    const suggestedLines = parseSuggestedSkillLines(payload.suggestion);

    if (suggestedLines.length === 0) {
      throw new Error('Gemini returned a skills suggestion that could not be parsed.');
    }

    const shouldApply = await showSuggestionModal(payload.suggestion, payload.model, 'Apply AI Skills?');

    if (shouldApply) {
      appState.skills = suggestedLines;
      updateResumePreview();
      renderActiveSection();
    }
  });
}

async function withAiBusy(key, task) {
  appState.ai.activeKey = key;
  renderActiveSection();

  try {
    await task();
  } catch (error) {
    console.error('AI request failed:', error);
    await showMessage('AI Suggestion Unavailable', error.message, 'error');
  } finally {
    appState.ai.activeKey = '';
    renderActiveSection();
  }
}

function isAiBusy(key) {
  return appState.ai.activeKey === key;
}

async function requestAiSuggestion(prompt) {
  const response = await fetch('/api/ai/suggest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt })
  });
  const payload = await parseJsonResponse(response);

  if (!response.ok) {
    throw new Error(payload.error || 'Unable to generate an AI suggestion.');
  }

  return payload;
}

async function saveJson(url, method, body) {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const payload = await parseJsonResponse(response);

  if (!response.ok) {
    throw new Error(payload.error || `Request failed with status ${response.status}.`);
  }

  return payload;
}

async function syncEducationRecord() {
  const payload = {
    university: appState.education.university,
    degree_level: appState.education.degreeLevel,
    degree_name: appState.education.degreeName,
    gpa: appState.education.gpa
  };

  if (isPersistedId(appState.education.id)) {
    await saveJson(`/api/education/${appState.education.id}`, 'PUT', payload);
    return;
  }

  await saveJson('/api/education', 'POST', payload);
}

async function syncCollectionRecords(resource, entries, buildPayload, deletedIds = []) {
  for (const id of uniquePersistedIds(deletedIds)) {
    await saveJson(`/api/${resource}/${id}`, 'DELETE', {});
  }

  for (const entry of entries) {
    const payload = buildPayload(entry);

    if (isPersistedId(entry.id)) {
      await saveJson(`/api/${resource}/${entry.id}`, 'PUT', payload);
    } else {
      await saveJson(`/api/${resource}`, 'POST', payload);
    }
  }
}

async function syncSkillsRecords() {
  const deleteIds = [...appState.deleted.skills];
  const desiredSkills = [];

  appState.skills.forEach((line) => {
    const sourceIds = Array.isArray(line.sourceSkillIds) ? [...line.sourceSkillIds] : [];
    const values = splitSkillsText(line.skillsText);

    values.forEach((skillName, index) => {
      desiredSkills.push({
        id: sourceIds[index],
        category: line.category.trim(),
        skill_name: skillName
      });
    });

    sourceIds.slice(values.length).forEach((id) => deleteIds.push(id));
  });

  for (const id of uniquePersistedIds(deleteIds)) {
    await saveJson(`/api/skills/${id}`, 'DELETE', {});
  }

  for (const skill of desiredSkills) {
    const payload = {
      category: skill.category,
      skill_name: skill.skill_name
    };

    if (isPersistedId(skill.id)) {
      await saveJson(`/api/skills/${skill.id}`, 'PUT', payload);
    } else {
      await saveJson('/api/skills', 'POST', payload);
    }
  }
}

function resetDeletedState() {
  Object.keys(appState.deleted).forEach((key) => {
    appState.deleted[key] = [];
  });
}

function addCollectionEntry(collection) {
  appState[collection].push(createNewEntry(collection));
  renderActiveSection();
  updateResumePreview();
}

function removeCollectionEntry(collection, index) {
  const entry = appState[collection]?.[index];

  if (!entry) {
    return;
  }

  if (collection === 'skills') {
    const sourceIds = Array.isArray(entry.sourceSkillIds) ? entry.sourceSkillIds : [];
    sourceIds.forEach((id) => {
      if (isPersistedId(id)) {
        appState.deleted.skills.push(Number(id));
      }
    });
  } else if (Object.hasOwn(appState.deleted, collection) && isPersistedId(entry.id)) {
    appState.deleted[collection].push(Number(entry.id));
  }

  appState[collection].splice(index, 1);
  renderActiveSection();
  updateResumePreview();
}

function addBulletToEntry(collection, index) {
  const entry = appState[collection]?.[index];

  if (!entry || !Array.isArray(entry.bullets)) {
    return;
  }

  entry.bullets.push(createBulletItem(''));
  renderActiveSection();
  updateResumePreview();
}

function removeBulletFromEntry(collection, index, bulletIndex) {
  const entry = appState[collection]?.[index];

  if (!entry?.bullets?.[bulletIndex]) {
    return;
  }

  entry.bullets.splice(bulletIndex, 1);

  if (entry.bullets.length === 0) {
    entry.bullets.push(createBulletItem(''));
  }

  renderActiveSection();
  updateResumePreview();
}

function createNewEntry(collection) {
  switch (collection) {
    case 'experience':
      return {
        id: createId(),
        includeInResume: true,
        companyTitle: '',
        startDate: '',
        endDate: '',
        bullets: [createBulletItem('')]
      };
    case 'projects':
      return {
        id: createId(),
        includeInResume: true,
        name: '',
        bullets: [createBulletItem('')]
      };
    case 'skills':
      return {
        id: createId(),
        includeInResume: true,
        category: '',
        skillsText: ''
      };
    case 'certifications':
      return {
        id: createId(),
        includeInResume: true,
        name: '',
        issuer: '',
        dateEarned: ''
      };
    case 'awards':
      return {
        id: createId(),
        includeInResume: true,
        title: '',
        dateReceived: '',
        description: ''
      };
    default:
      return {
        id: createId(),
        includeInResume: true,
        organizationTitle: '',
        startDate: '',
        endDate: '',
        description: ''
      };
  }
}

function updateResumePreview() {
  const previewElement = document.getElementById('resume-preview');
  const previewName = document.getElementById('preview-name');
  const previewContactLeft = document.getElementById('preview-contact-left');
  const previewContactRight = document.getElementById('preview-contact-right');
  const previewStatementContainer = document.getElementById('preview-statement-container');
  const previewEducationList = document.getElementById('preview-education-list');
  const previewJobsList = document.getElementById('preview-jobs-list');
  const previewProjectsList = document.getElementById('preview-projects-list');
  const previewSkillsList = document.getElementById('preview-skills-list');
  const previewLeadershipList = document.getElementById('preview-leadership-list');
  const previewCertificationsList = document.getElementById('preview-certifications-list');
  const previewAwardsList = document.getElementById('preview-awards-list');

  if (previewElement) {
    previewElement.classList.toggle('resume-modern', appState.previewTheme === 'modern');
    previewElement.classList.toggle('resume-professional', appState.previewTheme === 'professional');
  }

  if (previewName) {
    previewName.textContent = appState.personalInfo.fullName;
  }

  if (previewContactLeft) {
    previewContactLeft.innerHTML = `
      <p class="mb-0">${escapeHtml(appState.personalInfo.email)}</p>
      <p class="mb-0">${escapeHtml(appState.personalInfo.phone)}</p>
    `;
  }

  if (previewContactRight) {
    previewContactRight.innerHTML = `
      <p class="mb-0">${escapeHtml(appState.personalInfo.link1)}</p>
      <p class="mb-0">${escapeHtml(appState.personalInfo.link2)}</p>
    `;
  }

  if (previewStatementContainer) {
    previewStatementContainer.innerHTML = appState.previewTheme === 'professional'
      ? `<ul class="resume-bullet-list mb-0"><li>${escapeHtml(appState.statement.text)}</li></ul>`
      : `<p class="mb-0">${escapeHtml(appState.statement.text)}</p>`;
  }

  if (previewEducationList) {
    renderEducationPreview(previewEducationList);
  }

  if (previewJobsList) {
    renderExperiencePreview(previewJobsList, getIncludedEntries('experience'), 'experience');
  }

  if (previewProjectsList) {
    renderProjectsPreview(previewProjectsList);
  }

  if (previewSkillsList) {
    renderSkillsPreview(previewSkillsList);
  }

  if (previewLeadershipList) {
    renderExperiencePreview(previewLeadershipList, getIncludedEntries('leadership'), 'leadership');
  }

  if (previewCertificationsList) {
    renderCertificationsPreview(previewCertificationsList);
  }

  if (previewAwardsList) {
    renderAwardsPreview(previewAwardsList);
  }

  togglePreviewSection('preview-education-section', appState.education.includeInResume);
  togglePreviewSection('preview-experience-section', getIncludedEntries('experience').some(hasIncludedBullets));
  togglePreviewSection('preview-projects-section', getIncludedEntries('projects').some(hasIncludedBullets));
  togglePreviewSection('preview-skills-section', getIncludedEntries('skills').some((line) => splitSkillsText(line.skillsText).length > 0));
  togglePreviewSection('preview-leadership-section', getIncludedEntries('leadership').length > 0);
  togglePreviewSection('preview-certifications-section', getIncludedEntries('certifications').length > 0);
  togglePreviewSection('preview-awards-section', getIncludedEntries('awards').length > 0);

  adjustPreviewScale();
}

function renderEducationPreview(container) {
  if (!appState.education.includeInResume) {
    container.innerHTML = '';
    return;
  }

  const degreeLine = [appState.education.degreeLevel, appState.education.degreeName]
    .filter(Boolean)
    .join(' in ');

  container.innerHTML = `
    <article class="resume-entry">
      <div class="resume-entry-header d-flex flex-column flex-sm-row justify-content-between gap-1">
        <div>
          <h5 class="h6 mb-1">${escapeHtml(appState.education.university || 'University Name')}</h5>
          <p class="mb-0">${escapeHtml(degreeLine || 'Degree information')}</p>
        </div>
        ${appState.education.gpa ? `<p class="mb-0">${escapeHtml(`GPA: ${appState.education.gpa}`)}</p>` : ''}
      </div>
    </article>
  `;
}

function renderExperiencePreview(container, entries, collection) {
  const includedEntries = collection === 'experience'
    ? entries.filter(hasIncludedBullets)
    : entries;

  if (includedEntries.length === 0) {
    container.innerHTML = `<p class="mb-0 text-body-secondary">${escapeHtml(
      collection === 'experience'
        ? 'Professional experience entries will appear here when you add them.'
        : 'Leadership and volunteer entries will appear here when you add them.'
    )}</p>`;
    return;
  }

  container.innerHTML = includedEntries.map((entry) => `
    <article class="resume-entry mb-4">
      <div class="resume-entry-header d-flex flex-column flex-sm-row justify-content-between gap-1">
        <div>
          <h5 class="h6 mb-1">${escapeHtml(
            collection === 'experience'
              ? (entry.companyTitle || 'Company | Job Title')
              : (entry.organizationTitle || 'Organization | Position')
          )}</h5>
        </div>
        <p class="mb-0">${escapeHtml(formatDateRange(entry.startDate, entry.endDate))}</p>
      </div>
      ${renderBulletBlock(entry.bullets || entry.description)}
    </article>
  `).join('');
}

function renderProjectsPreview(container) {
  const includedProjects = getIncludedEntries('projects').filter(hasIncludedBullets);

  if (includedProjects.length === 0) {
    container.innerHTML = '<p class="mb-0 text-body-secondary">Technical projects will appear here when you add them.</p>';
    return;
  }

  container.innerHTML = includedProjects.map((project) => `
    <article class="resume-entry mb-4">
      <div class="resume-entry-header">
        <h5 class="h6 mb-1">${escapeHtml(project.name || 'Project Name')}</h5>
      </div>
      ${renderBulletBlock(project.bullets)}
    </article>
  `).join('');
}

function renderCertificationsPreview(container) {
  const includedCertifications = getIncludedEntries('certifications');

  if (includedCertifications.length === 0) {
    container.innerHTML = '<p class="mb-0 text-body-secondary">Certifications will appear here when you add them.</p>';
    return;
  }

  container.innerHTML = includedCertifications.map((certification) => `
    <article class="resume-entry mb-3">
      <div class="resume-entry-header d-flex flex-column flex-sm-row justify-content-between gap-1">
        <div>
          <h5 class="h6 mb-1">${escapeHtml(certification.name || 'Certification Name')}</h5>
          <p class="mb-0">${escapeHtml(certification.issuer || 'Issuing Organization')}</p>
        </div>
        <p class="mb-0">${escapeHtml(formatMonthYear(certification.dateEarned) || 'Date earned')}</p>
      </div>
    </article>
  `).join('');
}

function renderAwardsPreview(container) {
  const includedAwards = getIncludedEntries('awards');

  if (includedAwards.length === 0) {
    container.innerHTML = '<p class="mb-0 text-body-secondary">Awards will appear here when you add them.</p>';
    return;
  }

  container.innerHTML = includedAwards.map((award) => `
    <article class="resume-entry mb-4">
      <div class="resume-entry-header d-flex flex-column flex-sm-row justify-content-between gap-1">
        <div>
          <h5 class="h6 mb-1">${escapeHtml(award.title || 'Award Title')}</h5>
        </div>
        <p class="mb-0">${escapeHtml(formatMonthYear(award.dateReceived) || 'Date received')}</p>
      </div>
      ${award.description.trim() ? `<p class="mb-0">${escapeHtml(award.description)}</p>` : ''}
    </article>
  `).join('');
}

function renderSkillsPreview(container) {
  const includedSkills = getIncludedEntries('skills');

  if (includedSkills.length === 0) {
    container.innerHTML = '<p class="mb-0 text-body-secondary">Skills will appear here after the editor loads your saved skill lines.</p>';
    return;
  }

  container.innerHTML = includedSkills.map((line) => {
    const values = splitSkillsText(line.skillsText).join(', ');

    if (!values) {
      return '';
    }

    return `
      <ul class="resume-bullet-list mb-2">
        <li>
          ${line.category.trim() ? `<strong>${escapeHtml(line.category.trim())}:</strong> ` : ''}
          ${escapeHtml(values)}
        </li>
      </ul>
    `;
  }).join('');
}

function renderBulletBlock(source) {
  const bullets = Array.isArray(source)
    ? source.filter((bullet) => bullet.includeInResume !== false && bullet.text.trim())
    : splitIntoBulletObjects(source, true);

  if (bullets.length === 0) {
    return '';
  }

  return `<ul class="resume-bullet-list mb-0">${bullets.map((bullet) => `<li>${escapeHtml(bullet.text)}</li>`).join('')}</ul>`;
}

function getIncludedEntries(collection) {
  return (appState[collection] || []).filter((entry) => entry.includeInResume !== false);
}

function togglePreviewSection(sectionId, shouldShow) {
  const section = document.getElementById(sectionId);

  if (section) {
    section.classList.toggle('d-none', !shouldShow);
  }
}

function adjustPreviewScale() {
  const shell = document.getElementById('resume-preview-scale-shell');
  const previewElement = document.getElementById('resume-preview');
  const previewFrame = previewElement?.closest('.preview-frame');

  if (!shell || !previewElement || !previewFrame) {
    return;
  }

  const baseWidth = 794;
  const baseHeight = 1123;
  previewElement.style.zoom = '1';
  previewElement.style.transform = 'scale(1)';
  previewElement.style.width = `${baseWidth}px`;
  previewElement.style.minHeight = `${baseHeight}px`;
  previewElement.style.height = 'auto';
  shell.style.width = `${baseWidth}px`;
  shell.style.minHeight = `${baseHeight}px`;
  shell.style.height = 'auto';

  const contentHeight = Math.max(previewElement.scrollHeight, baseHeight);
  const contentWidth = previewElement.offsetWidth || baseWidth;
  const availableWidth = Math.max(previewFrame.clientWidth - 12, 280);
  const viewportScale = Math.min(1, availableWidth / contentWidth);

  previewElement.style.transform = `scale(${viewportScale})`;
  shell.style.width = `${contentWidth * viewportScale}px`;
  shell.style.height = `${contentHeight * viewportScale}px`;
}

function handleExportPdfClick() {
  const previewElement = document.getElementById('resume-preview');

  if (!previewElement) {
    console.error('Resume preview element was not found.');
    return;
  }
  if (typeof html2pdf !== 'function') {
    showMessage('Export Unavailable', 'The PDF export library did not load correctly.', 'error');
    return;
  }

  const exportHost = document.createElement('div');
  const exportClone = previewElement.cloneNode(true);
  const baseWidth = 794;
  const baseHeight = 1123;

  exportHost.className = 'resume-export-host';
  exportClone.classList.add('resume-export-clone');
  exportClone.style.minHeight = `${baseHeight}px`;
  exportClone.style.height = 'auto';
  exportClone.style.maxWidth = 'none';
  exportClone.style.width = `${baseWidth}px`;
  exportClone.style.zoom = '1';
  exportClone.style.transform = 'none';
  exportHost.appendChild(exportClone);
  document.body.appendChild(exportHost);

  const fileBaseName = (appState.personalInfo.fullName || 'resume')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'resume';

  const options = {
    margin: [0, 0, 0, 0],
    filename: `${fileBaseName}-${appState.previewTheme}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, scrollY: 0, backgroundColor: '#ffffff' },
    jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
    pagebreak: {
      mode: ['css', 'legacy'],
      avoid: ['.resume-section-title', '.resume-entry', '.resume-entry-header', '.resume-bullet-list li']
    }
  };

  html2pdf().set(options).from(exportClone).save().then(() => {
    exportHost.remove();
  }).catch((error) => {
    exportHost.remove();
    console.error('PDF export failed:', error);
    showMessage('Export Failed', 'Unable to export the resume as a PDF.', 'error');
  });
}

async function showCreditsAttribution() {
  const html = `
    <div class="text-start">
      <p class="mb-3">Thank you to the open-source libraries and services that help power Resu-maker.</p>
      <ul class="mb-0 ps-3">
        <li><strong>Bootstrap</strong> for responsive layout and UI foundations.</li>
        <li><strong>Bootswatch (Lux)</strong> for the local visual theme.</li>
        <li><strong>SweetAlert2</strong> for accessible modal dialogs and confirmations.</li>
        <li><strong>html2pdf.js</strong> for client-side PDF export.</li>
        <li><strong>Google Gemini API</strong> for AI-assisted resume suggestions and polishing.</li>
      </ul>
    </div>
  `;

  if (typeof Swal !== 'undefined' && Swal.fire) {
    await Swal.fire({
      title: 'Credits & Attribution',
      html,
      icon: 'info',
      confirmButtonText: 'Close'
    });
    return;
  }

  window.alert('Credits & Attribution:\nBootstrap, Bootswatch (Lux), SweetAlert2, html2pdf.js, and the Google Gemini API.');
}

function buildStatementPrompt() {
  return [
    'Write a punchy, short, descriptive professional statement for a resume.',
    'Keep it to 2 or 3 sentences.',
    'Focus on a specific goal and strongest qualifications.',
    'Do not use bullet points or quotation marks.',
    '',
    `Name: ${appState.personalInfo.fullName}`,
    `Experience and project context:`,
    summarizeResumeContent()
  ].join('\n');
}

function buildCollectionPrompt(collection, entry) {
  const label = collection === 'experience'
    ? `Company and job title: ${entry.companyTitle}`
    : collection === 'projects'
      ? `Project name: ${entry.name}`
      : `Organization and position: ${entry.organizationTitle}`;

  return [
    'Rewrite the following resume description so it sounds professional, concise, and well punctuated.',
    'Return only the revised bullet points, with one bullet point per line and no bullet symbols.',
    '',
    label,
    `Current text:\n${getEntryBulletText(entry) || entry.description || 'No description provided.'}`
  ].join('\n');
}

function buildSkillsPrompt() {
  return [
    'Suggest resume skills grouped into optional categories.',
    'Return one skill line per line.',
    'Use this format when there is a category: Category: skill, skill, skill',
    'Use this format when there is no category: skill, skill, skill',
    '',
    summarizeResumeContent()
  ].join('\n');
}

function summarizeResumeContent() {
  const experienceText = appState.experience.map((entry) => `${entry.companyTitle}: ${getEntryBulletText(entry)}`).join('\n');
  const projectText = appState.projects.map((entry) => `${entry.name}: ${getEntryBulletText(entry)}`).join('\n');
  const leadershipText = appState.leadership.map((entry) => `${entry.organizationTitle}: ${entry.description}`).join('\n');
  const awardText = appState.awards.map((entry) => `${entry.title}: ${entry.description}`).join('\n');

  return [experienceText, projectText, leadershipText, awardText].filter(Boolean).join('\n');
}

function parseSuggestedSkillLines(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const colonIndex = line.indexOf(':');

      if (colonIndex === -1) {
        return {
          id: createId(),
          includeInResume: true,
          category: '',
          skillsText: line
        };
      }

      return {
        id: createId(),
        includeInResume: true,
        category: line.slice(0, colonIndex).trim(),
        skillsText: line.slice(colonIndex + 1).trim()
      };
    })
    .filter((line) => splitSkillsText(line.skillsText).length > 0);
}

function createCollectionEntryMarkup(collection, entry, index) {
  if (collection === 'projects') {
    return createProjectEntryMarkup(entry, index);
  }

  if (collection === 'skills') {
    return createSkillLineMarkup(entry, index);
  }

  if (collection === 'certifications') {
    return createCertificationEntryMarkup(entry, index);
  }

  if (collection === 'awards') {
    return createAwardEntryMarkup(entry, index);
  }

  return createExperienceLikeMarkup(collection, entry, index);
}

function createExperienceLikeMarkup(collection, entry, index) {
  const isExperience = collection === 'experience';
  const titleLabel = isExperience ? 'Company | Job Title' : 'Organization | Position';
  const titleField = isExperience ? 'companyTitle' : 'organizationTitle';
  const titleValue = isExperience ? entry.companyTitle : entry.organizationTitle;

  return `
    <fieldset class="rounded-3 border p-3">
      <legend class="float-none w-auto px-2 fs-6 mb-2">${isExperience ? `Job ${index + 1}` : `Entry ${index + 1}`}</legend>
      <div class="row g-3">
        <div class="col-12">
          <div class="form-check">
            <input
              id="${collection}-include-${index}"
              type="checkbox"
              class="form-check-input"
              ${entry.includeInResume !== false ? 'checked' : ''}
              data-collection="${collection}"
              data-index="${index}"
              data-field="includeInResume"
              aria-label="Include this entry in resume"
            >
            <label for="${collection}-include-${index}" class="form-check-label">Include in Resume</label>
          </div>
        </div>
        <div class="col-12">
          <label for="${collection}-title-${index}" class="form-label">${titleLabel}</label>
          <input
            id="${collection}-title-${index}"
            type="text"
            class="form-control"
            value="${escapeHtml(titleValue)}"
            data-collection="${collection}"
            data-index="${index}"
            data-field="${titleField}"
            aria-label="${titleLabel}"
          >
        </div>
        <div class="col-12 col-lg-6">
          <label for="${collection}-start-${index}" class="form-label">Start Date</label>
          <input
            id="${collection}-start-${index}"
            type="date"
            class="form-control"
            value="${escapeHtml(entry.startDate)}"
            data-collection="${collection}"
            data-index="${index}"
            data-field="startDate"
            aria-label="Start date"
          >
        </div>
        <div class="col-12 col-lg-6">
          <label for="${collection}-end-${index}" class="form-label">End Date</label>
          <input
            id="${collection}-end-${index}"
            type="date"
            class="form-control"
            value="${escapeHtml(entry.endDate)}"
            data-collection="${collection}"
            data-index="${index}"
            data-field="endDate"
            aria-label="End date"
          >
        </div>
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
            <label class="form-label mb-0">Responsibilities</label>
            <button
              type="button"
              class="btn btn-outline-secondary btn-sm"
              data-action="add-bullet"
              data-collection="${collection}"
              data-index="${index}"
              aria-label="Add responsibility bullet"
            >
              Add Bullet
            </button>
          </div>
          <div class="d-grid gap-2">
            ${createBulletEditorMarkup(collection, index, entry.bullets, 'responsibility')}
          </div>
        </div>
        <div class="col-12 d-flex flex-column flex-sm-row gap-2">
          <button
            type="button"
            class="btn btn-info"
            data-action="ai-polish"
            data-collection="${collection}"
            data-index="${index}"
            aria-label="Polish all responsibility bullets with AI"
            ${isAiBusy(collection) ? 'disabled' : ''}
          >
            ${isAiBusy(collection) ? 'Working...' : 'Polish Bullets with AI'}
          </button>
          <button
            type="button"
            class="btn btn-outline-danger"
            data-action="remove"
            data-collection="${collection}"
            data-index="${index}"
            aria-label="Remove entry"
          >
            Remove
          </button>
        </div>
      </div>
    </fieldset>
  `;
}

function createProjectEntryMarkup(entry, index) {
  return `
    <fieldset class="rounded-3 border p-3">
      <legend class="float-none w-auto px-2 fs-6 mb-2">Project ${index + 1}</legend>
      <div class="row g-3">
        <div class="col-12">
          <div class="form-check">
            <input
              id="project-include-${index}"
              type="checkbox"
              class="form-check-input"
              ${entry.includeInResume !== false ? 'checked' : ''}
              data-collection="projects"
              data-index="${index}"
              data-field="includeInResume"
              aria-label="Include this project in resume"
            >
            <label for="project-include-${index}" class="form-check-label">Include in Resume</label>
          </div>
        </div>
        <div class="col-12">
          <label for="project-name-${index}" class="form-label">Project Name</label>
          <input
            id="project-name-${index}"
            type="text"
            class="form-control"
            value="${escapeHtml(entry.name)}"
            data-collection="projects"
            data-index="${index}"
            data-field="name"
            aria-label="Project name"
          >
        </div>
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
            <label class="form-label mb-0">Project Details</label>
            <button
              type="button"
              class="btn btn-outline-secondary btn-sm"
              data-action="add-bullet"
              data-collection="projects"
              data-index="${index}"
              aria-label="Add project detail bullet"
            >
              Add Bullet
            </button>
          </div>
          <div class="d-grid gap-2">
            ${createBulletEditorMarkup('projects', index, entry.bullets, 'detail')}
          </div>
        </div>
        <div class="col-12 d-flex flex-column flex-sm-row gap-2">
          <button
            type="button"
            class="btn btn-info"
            data-action="ai-polish"
            data-collection="projects"
            data-index="${index}"
            aria-label="Polish all project bullets with AI"
            ${isAiBusy('projects') ? 'disabled' : ''}
          >
            ${isAiBusy('projects') ? 'Working...' : 'Polish Bullets with AI'}
          </button>
          <button
            type="button"
            class="btn btn-outline-danger"
            data-action="remove"
            data-collection="projects"
            data-index="${index}"
            aria-label="Remove project"
          >
            Remove
          </button>
        </div>
      </div>
    </fieldset>
  `;
}

function createBulletEditorMarkup(collection, entryIndex, bullets, bulletLabel) {
  const safeBullets = Array.isArray(bullets) && bullets.length > 0 ? bullets : [createBulletItem('')];

  return safeBullets.map((bullet, bulletIndex) => `
    <div class="rounded-3 border p-2">
      <div class="d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-2">
        <div class="form-check mb-0 flex-shrink-0 text-nowrap">
            <input
              id="${collection}-bullet-include-${entryIndex}-${bulletIndex}"
              type="checkbox"
              class="form-check-input"
              ${bullet.includeInResume !== false ? 'checked' : ''}
              data-collection="${collection}"
              data-index="${entryIndex}"
              data-bullet-index="${bulletIndex}"
              data-field="includeInResume"
              aria-label="Include this ${bulletLabel} in resume"
            >
            <label for="${collection}-bullet-include-${entryIndex}-${bulletIndex}" class="form-check-label">Include</label>
        </div>
        <div class="flex-grow-1 w-100">
          <label for="${collection}-bullet-text-${entryIndex}-${bulletIndex}" class="visually-hidden">${bulletLabel}</label>
          <input
            id="${collection}-bullet-text-${entryIndex}-${bulletIndex}"
            type="text"
            class="form-control flex-grow-1"
            value="${escapeHtml(bullet.text)}"
            data-collection="${collection}"
            data-index="${entryIndex}"
            data-bullet-index="${bulletIndex}"
            data-field="text"
            aria-label="${bulletLabel} text"
          >
        </div>
        <button
          type="button"
          class="btn btn-outline-danger flex-shrink-0"
          data-action="remove-bullet"
          data-collection="${collection}"
          data-index="${entryIndex}"
          data-bullet-index="${bulletIndex}"
          aria-label="Remove this ${bulletLabel}"
        >
          Remove
        </button>
      </div>
    </div>
  `).join('');
}

function createSkillLineMarkup(entry, index) {
  return `
    <fieldset class="rounded-3 border p-3">
      <legend class="float-none w-auto px-2 fs-6 mb-2">Skill Line ${index + 1}</legend>
      <div class="row g-3">
        <div class="col-12">
          <div class="form-check">
            <input
              id="skill-include-${index}"
              type="checkbox"
              class="form-check-input"
              ${entry.includeInResume !== false ? 'checked' : ''}
              data-collection="skills"
              data-index="${index}"
              data-field="includeInResume"
              aria-label="Include this skill line in resume"
            >
            <label for="skill-include-${index}" class="form-check-label">Include in Resume</label>
          </div>
        </div>
        <div class="col-12 col-lg-4">
          <label for="skill-category-${index}" class="form-label">Category (Optional)</label>
          <input
            id="skill-category-${index}"
            type="text"
            class="form-control"
            value="${escapeHtml(entry.category)}"
            data-collection="skills"
            data-index="${index}"
            data-field="category"
            aria-label="Optional skill category"
          >
        </div>
        <div class="col-12 col-lg-8">
          <label for="skill-values-${index}" class="form-label">Skills (Comma Separated)</label>
          <input
            id="skill-values-${index}"
            type="text"
            class="form-control"
            value="${escapeHtml(entry.skillsText)}"
            data-collection="skills"
            data-index="${index}"
            data-field="skillsText"
            aria-label="Comma separated skills"
          >
        </div>
        <div class="col-12">
          <button
            type="button"
            class="btn btn-outline-danger"
            data-action="remove"
            data-collection="skills"
            data-index="${index}"
            aria-label="Remove skill line"
          >
            Remove
          </button>
        </div>
      </div>
    </fieldset>
  `;
}

function createCertificationEntryMarkup(entry, index) {
  return `
    <fieldset class="rounded-3 border p-3">
      <legend class="float-none w-auto px-2 fs-6 mb-2">Certification ${index + 1}</legend>
      <div class="row g-3">
        <div class="col-12">
          <div class="form-check">
            <input
              id="certification-include-${index}"
              type="checkbox"
              class="form-check-input"
              ${entry.includeInResume !== false ? 'checked' : ''}
              data-collection="certifications"
              data-index="${index}"
              data-field="includeInResume"
              aria-label="Include this certification in resume"
            >
            <label for="certification-include-${index}" class="form-check-label">Include in Resume</label>
          </div>
        </div>
        <div class="col-12 col-lg-5">
          <label for="certification-name-${index}" class="form-label">Certification Name</label>
          <input
            id="certification-name-${index}"
            type="text"
            class="form-control"
            value="${escapeHtml(entry.name)}"
            data-collection="certifications"
            data-index="${index}"
            data-field="name"
            aria-label="Certification name"
          >
        </div>
        <div class="col-12 col-lg-4">
          <label for="certification-issuer-${index}" class="form-label">Issuer</label>
          <input
            id="certification-issuer-${index}"
            type="text"
            class="form-control"
            value="${escapeHtml(entry.issuer)}"
            data-collection="certifications"
            data-index="${index}"
            data-field="issuer"
            aria-label="Certification issuer"
          >
        </div>
        <div class="col-12 col-lg-3">
          <label for="certification-date-${index}" class="form-label">Date Earned</label>
          <input
            id="certification-date-${index}"
            type="date"
            class="form-control"
            value="${escapeHtml(entry.dateEarned)}"
            data-collection="certifications"
            data-index="${index}"
            data-field="dateEarned"
            aria-label="Certification date earned"
          >
        </div>
        <div class="col-12">
          <button
            type="button"
            class="btn btn-outline-danger"
            data-action="remove"
            data-collection="certifications"
            data-index="${index}"
            aria-label="Remove certification"
          >
            Remove
          </button>
        </div>
      </div>
    </fieldset>
  `;
}

function createAwardEntryMarkup(entry, index) {
  return `
    <fieldset class="rounded-3 border p-3">
      <legend class="float-none w-auto px-2 fs-6 mb-2">Award ${index + 1}</legend>
      <div class="row g-3">
        <div class="col-12">
          <div class="form-check">
            <input
              id="award-include-${index}"
              type="checkbox"
              class="form-check-input"
              ${entry.includeInResume !== false ? 'checked' : ''}
              data-collection="awards"
              data-index="${index}"
              data-field="includeInResume"
              aria-label="Include this award in resume"
            >
            <label for="award-include-${index}" class="form-check-label">Include in Resume</label>
          </div>
        </div>
        <div class="col-12 col-lg-8">
          <label for="award-title-${index}" class="form-label">Award Title</label>
          <input
            id="award-title-${index}"
            type="text"
            class="form-control"
            value="${escapeHtml(entry.title)}"
            data-collection="awards"
            data-index="${index}"
            data-field="title"
            aria-label="Award title"
          >
        </div>
        <div class="col-12 col-lg-4">
          <label for="award-date-${index}" class="form-label">Date Received</label>
          <input
            id="award-date-${index}"
            type="date"
            class="form-control"
            value="${escapeHtml(entry.dateReceived)}"
            data-collection="awards"
            data-index="${index}"
            data-field="dateReceived"
            aria-label="Award date received"
          >
        </div>
        <div class="col-12">
          <label for="award-description-${index}" class="form-label">Description</label>
          <textarea
            id="award-description-${index}"
            class="form-control"
            rows="3"
            data-collection="awards"
            data-index="${index}"
            data-field="description"
            aria-label="Award description"
          >${escapeHtml(entry.description)}</textarea>
        </div>
        <div class="col-12">
          <button
            type="button"
            class="btn btn-outline-danger"
            data-action="remove"
            data-collection="awards"
            data-index="${index}"
            aria-label="Remove award"
          >
            Remove
          </button>
        </div>
      </div>
    </fieldset>
  `;
}

function normalizeExperienceRow(row) {
  return {
    id: row.id || createId(),
    includeInResume: true,
    companyTitle: [row.company, row.title].filter(Boolean).join(' | '),
    startDate: row.start_date || '',
    endDate: row.end_date || '',
    bullets: parseStoredBullets(row.responsibilities)
  };
}

function normalizeEducationRow(row) {
  return {
    id: row.id || createId(),
    university: row.university || EDUCATION_DEFAULTS.university,
    degreeLevel: row.degree_level || EDUCATION_DEFAULTS.degreeLevel,
    degreeName: row.degree_name || EDUCATION_DEFAULTS.degreeName,
    gpa: row.gpa || '',
    includeInResume: true
  };
}

function normalizeProjectRow(row) {
  return {
    id: row.id || createId(),
    includeInResume: true,
    name: row.name || '',
    bullets: parseStoredBullets(row.description)
  };
}

function normalizeLeadershipRow(row) {
  return {
    id: row.id || createId(),
    includeInResume: true,
    organizationTitle: [row.organization, row.title].filter(Boolean).join(' | '),
    startDate: row.start_date || '',
    endDate: row.end_date || '',
    description: normalizeBulletText(row.description || '')
  };
}

function normalizeCertificationRow(row) {
  return {
    id: row.id || createId(),
    includeInResume: true,
    name: row.name || '',
    issuer: row.issuer || '',
    dateEarned: row.date_earned || ''
  };
}

function normalizeAwardRow(row) {
  return {
    id: row.id || createId(),
    includeInResume: true,
    title: row.title || '',
    dateReceived: row.date_received || '',
    description: row.description || ''
  };
}

function normalizeSkillRows(rows) {
  const grouped = new Map();

  rows.forEach((row) => {
    const category = row.category || '';
    const key = category.trim();

    if (!grouped.has(key)) {
      grouped.set(key, {
        id: createId(),
        includeInResume: true,
        category: key,
        skillsText: '',
        sourceSkillIds: []
      });
    }

    const group = grouped.get(key);
    const values = splitSkillsText(group.skillsText);
    values.push(row.skill_name || '');
    group.skillsText = values.filter(Boolean).join(', ');
    group.sourceSkillIds.push(row.id);
  });

  return Array.from(grouped.values());
}

function buildJobPayload(entry) {
  const [company, title] = splitCombinedTitle(entry.companyTitle);

  return {
    title,
    company,
    start_date: entry.startDate,
    end_date: entry.endDate,
    responsibilities: serializeBulletField(entry.bullets)
  };
}

function buildProjectPayload(entry) {
  return {
    name: entry.name.trim(),
    description: serializeBulletField(entry.bullets)
  };
}

function buildLeadershipPayload(entry) {
  const [organization, title] = splitCombinedTitle(entry.organizationTitle);

  return {
    title,
    organization,
    start_date: entry.startDate,
    end_date: entry.endDate,
    description: normalizeBulletText(entry.description)
  };
}

function buildCertificationPayload(entry) {
  return {
    name: entry.name.trim(),
    issuer: entry.issuer.trim(),
    date_earned: entry.dateEarned
  };
}

function buildAwardPayload(entry) {
  return {
    title: entry.title.trim(),
    date_received: entry.dateReceived,
    description: entry.description.trim()
  };
}

function createBulletItem(text, includeInResume = true) {
  return {
    id: createId(),
    text: String(text || ''),
    includeInResume
  };
}

function splitIntoBulletObjects(text, includeInResume = true) {
  return splitIntoBulletLines(text).map((line) => createBulletItem(line, includeInResume));
}

function parseStoredBullets(value) {
  const trimmed = String(value || '').trim();

  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const bullets = Array.isArray(parsed?.bullets) ? parsed.bullets : [];
      const normalized = bullets
        .filter((bullet) => typeof bullet?.text === 'string')
        .map((bullet) => createBulletItem(bullet.text, bullet.includeInResume !== false));

      return normalized.length > 0 ? normalized : [createBulletItem('')];
    } catch (error) {
      console.warn('Unable to parse stored bullet JSON, falling back to line parsing.', error);
    }
  }

  return trimmed ? splitIntoBulletObjects(trimmed) : [createBulletItem('')];
}

function serializeBulletField(bullets) {
  return JSON.stringify({
    bullets: (Array.isArray(bullets) ? bullets : [])
      .map((bullet) => ({
        text: String(bullet?.text || '').trim(),
        includeInResume: bullet?.includeInResume !== false
      }))
      .filter((bullet) => bullet.text)
  });
}

function hasIncludedBullets(entry) {
  return Array.isArray(entry?.bullets)
    && entry.includeInResume !== false
    && entry.bullets.some((bullet) => bullet.includeInResume !== false && bullet.text.trim());
}

function getEntryBulletText(entry) {
  if (Array.isArray(entry?.bullets)) {
    return entry.bullets
      .map((bullet) => bullet.text.trim())
      .filter(Boolean)
      .join('\n');
  }

  return String(entry?.description || '').trim();
}

function isPersistedId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

function uniquePersistedIds(ids) {
  return [...new Set((ids || []).filter(isPersistedId).map((id) => Number(id)))];
}

function splitCombinedTitle(value) {
  const parts = String(value || '')
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return ['', ''];
  }

  if (parts.length === 1) {
    return [parts[0], ''];
  }

  return [parts[0], parts.slice(1).join(' | ')];
}

function createEmptyMessage(message) {
  return `<div class="rounded-3 border border-dashed p-4"><p class="mb-0 text-body-secondary">${escapeHtml(message)}</p></div>`;
}

function formatDateRange(startDate, endDate) {
  const formattedStart = formatMonthYear(startDate);
  const formattedEnd = endDate ? formatMonthYear(endDate) : 'Present';

  if (!formattedStart && !endDate) {
    return 'Dates not set';
  }

  if (!formattedStart) {
    return formattedEnd;
  }

  return `${formattedStart} - ${formattedEnd}`;
}

function formatMonthYear(dateString) {
  if (!dateString) {
    return '';
  }

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric'
  });
}

function normalizeBulletText(text) {
  return splitIntoBulletLines(text).join('\n');
}

function splitIntoBulletLines(text) {
  const cleaned = String(text || '')
    .replaceAll('\r\n', '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return cleaned.length > 0 ? cleaned : ['Add details here.'];
}

function splitSkillsText(text) {
  return String(text || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

function createId() {
  return `id-${Math.random().toString(36).slice(2, 10)}`;
}

async function parseJsonResponse(response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    const snippet = text.slice(0, 120).replaceAll('\n', ' ');
    throw new Error(`Expected JSON response but received: ${snippet}`);
  }
}

async function showSuggestionModal(suggestion, modelName, title) {
  if (typeof Swal !== 'undefined' && Swal.fire) {
    const result = await Swal.fire({
      title,
      text: suggestion,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Apply',
      cancelButtonText: 'Keep Current Text',
      footer: modelName ? `Generated with ${modelName}` : ''
    });

    return result.isConfirmed;
  }

  return window.confirm(`${title}\n\n${suggestion}`);
}

async function showMessage(title, text, icon) {
  if (typeof Swal !== 'undefined' && Swal.fire) {
    await Swal.fire({ title, text, icon });
    return;
  }

  window.alert(`${title}\n\n${text}`);
}

async function confirmAction(title, text) {
  if (typeof Swal !== 'undefined' && Swal.fire) {
    const result = await Swal.fire({
      title,
      text,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Continue',
      cancelButtonText: 'Cancel'
    });

    return result.isConfirmed;
  }

  return window.confirm(`${title}\n\n${text}`);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
