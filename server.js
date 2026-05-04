/**
 * AI-generated with review for Resu-maker.
 * This file boots the Express API server and connects it to SQLite.
 */

const path = require('path');
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ quiet: true });

const app = express();
const port = Number.parseInt(process.env.PORT, 10) || 3000;
const databasePath = path.resolve(
  __dirname,
  process.env.DB_PATH || path.join('db', 'resume_builder.sqlite')
);
const geminiModelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

// Parse incoming JSON bodies for RESTful POST and PUT requests.
app.use(express.json());

// Serve the single-page application and other static frontend assets.
app.use(express.static(path.join(__dirname, 'public')));

// Open one shared SQLite connection for the API.
const db = new sqlite3.Database(databasePath, (error) => {
  if (error) {
    console.error('Failed to connect to the SQLite database:', error.message);
    process.exit(1);
  }

  console.log(`Connected to SQLite database at ${databasePath}`);
});

// Basic health-style route for retrieving stored jobs as a JSON array.
app.get('/api/jobs', (request, response) => {
  const sql = `
    SELECT id, title, company, start_date, end_date, responsibilities
    FROM Jobs
    ORDER BY start_date DESC, id DESC
  `;

  db.all(sql, [], (error, rows) => {
    if (error) {
      response.status(500).json({
        error: 'Failed to retrieve jobs.'
      });
      return;
    }

    response.status(200).json(rows);
  });
});

// Retrieve the single saved profile row used for personal info and statement.
app.get('/api/profile', (request, response) => {
  const sql = `
    SELECT id, full_name, email, phone, link_1, link_2, professional_statement
    FROM ResumeProfile
    ORDER BY id DESC
    LIMIT 1
  `;

  db.all(sql, [], (error, rows) => {
    if (error) {
      response.status(500).json({
        error: 'Failed to retrieve profile.'
      });
      return;
    }

    response.status(200).json(rows);
  });
});

// Retrieve stored skills as a JSON array for the SPA editor.
app.get('/api/skills', (request, response) => {
  const sql = `
    SELECT id, category, skill_name
    FROM Skills
    ORDER BY category ASC, skill_name ASC, id ASC
  `;

  db.all(sql, [], (error, rows) => {
    if (error) {
      response.status(500).json({
        error: 'Failed to retrieve skills.'
      });
      return;
    }

    response.status(200).json(rows);
  });
});

// Retrieve stored education rows as a JSON array for the SPA editor.
app.get('/api/education', (request, response) => {
  const sql = `
    SELECT id, university, degree_level, degree_name, gpa
    FROM Education
    ORDER BY id ASC
  `;

  db.all(sql, [], (error, rows) => {
    if (error) {
      response.status(500).json({
        error: 'Failed to retrieve education.'
      });
      return;
    }

    response.status(200).json(rows);
  });
});

// Retrieve stored technical projects as a JSON array for the SPA editor.
app.get('/api/projects', (request, response) => {
  const sql = `
    SELECT id, name, description
    FROM Projects
    ORDER BY id ASC
  `;

  db.all(sql, [], (error, rows) => {
    if (error) {
      response.status(500).json({
        error: 'Failed to retrieve projects.'
      });
      return;
    }

    response.status(200).json(rows);
  });
});

// Retrieve stored leadership and volunteer experience as a JSON array for the SPA editor.
app.get('/api/leadership', (request, response) => {
  const sql = `
    SELECT id, title, organization, start_date, end_date, description
    FROM LeadershipExperience
    ORDER BY start_date DESC, id DESC
  `;

  db.all(sql, [], (error, rows) => {
    if (error) {
      response.status(500).json({
        error: 'Failed to retrieve leadership experience.'
      });
      return;
    }

    response.status(200).json(rows);
  });
});

// Retrieve stored certifications as a JSON array for the SPA editor.
app.get('/api/certifications', (request, response) => {
  const sql = `
    SELECT id, name, issuer, date_earned
    FROM Certifications
    ORDER BY date_earned DESC, id DESC
  `;

  db.all(sql, [], (error, rows) => {
    if (error) {
      response.status(500).json({
        error: 'Failed to retrieve certifications.'
      });
      return;
    }

    response.status(200).json(rows);
  });
});

// Retrieve stored awards as a JSON array for the SPA editor.
app.get('/api/awards', (request, response) => {
  const sql = `
    SELECT id, title, date_received, description
    FROM Awards
    ORDER BY date_received DESC, id DESC
  `;

  db.all(sql, [], (error, rows) => {
    if (error) {
      response.status(500).json({
        error: 'Failed to retrieve awards.'
      });
      return;
    }

    response.status(200).json(rows);
  });
});

app.post('/api/education', async (request, response) => {
  const payload = validateEducationPayload(request.body);

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        INSERT INTO Education (university, degree_level, degree_name, gpa)
        VALUES (?, ?, ?, ?)
      `,
      [payload.university, payload.degreeLevel, payload.degreeName, payload.gpa]
    );

    response.status(201).json({ id: result.lastID, message: 'Education created successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to create education.' });
  }
});

app.put('/api/education/:id', async (request, response) => {
  const recordId = getResourceId(request.params.id);
  const payload = validateEducationPayload(request.body);

  if (!recordId) {
    response.status(400).json({ error: 'A valid education id is required.' });
    return;
  }

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        UPDATE Education
        SET university = ?, degree_level = ?, degree_name = ?, gpa = ?
        WHERE id = ?
      `,
      [payload.university, payload.degreeLevel, payload.degreeName, payload.gpa, recordId]
    );

    if (result.changes === 0) {
      response.status(404).json({ error: 'Education record not found.' });
      return;
    }

    response.status(200).json({ message: 'Education updated successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to update education.' });
  }
});

app.delete('/api/education/:id', async (request, response) => {
  await handleDeleteById(response, 'Education', request.params.id, 'Education record');
});

app.post('/api/jobs', async (request, response) => {
  const payload = validateJobPayload(request.body);

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        INSERT INTO Jobs (title, company, start_date, end_date, responsibilities)
        VALUES (?, ?, ?, ?, ?)
      `,
      [payload.title, payload.company, payload.startDate, payload.endDate, payload.responsibilities]
    );

    response.status(201).json({ id: result.lastID, message: 'Job created successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to create job.' });
  }
});

app.put('/api/jobs/:id', async (request, response) => {
  const recordId = getResourceId(request.params.id);
  const payload = validateJobPayload(request.body);

  if (!recordId) {
    response.status(400).json({ error: 'A valid job id is required.' });
    return;
  }

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        UPDATE Jobs
        SET title = ?, company = ?, start_date = ?, end_date = ?, responsibilities = ?
        WHERE id = ?
      `,
      [payload.title, payload.company, payload.startDate, payload.endDate, payload.responsibilities, recordId]
    );

    if (result.changes === 0) {
      response.status(404).json({ error: 'Job not found.' });
      return;
    }

    response.status(200).json({ message: 'Job updated successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to update job.' });
  }
});

app.delete('/api/jobs/:id', async (request, response) => {
  await handleDeleteById(response, 'Jobs', request.params.id, 'Job');
});

app.post('/api/projects', async (request, response) => {
  const payload = validateProjectPayload(request.body);

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        INSERT INTO Projects (name, description)
        VALUES (?, ?)
      `,
      [payload.name, payload.description]
    );

    response.status(201).json({ id: result.lastID, message: 'Project created successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to create project.' });
  }
});

app.put('/api/projects/:id', async (request, response) => {
  const recordId = getResourceId(request.params.id);
  const payload = validateProjectPayload(request.body);

  if (!recordId) {
    response.status(400).json({ error: 'A valid project id is required.' });
    return;
  }

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        UPDATE Projects
        SET name = ?, description = ?
        WHERE id = ?
      `,
      [payload.name, payload.description, recordId]
    );

    if (result.changes === 0) {
      response.status(404).json({ error: 'Project not found.' });
      return;
    }

    response.status(200).json({ message: 'Project updated successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to update project.' });
  }
});

app.delete('/api/projects/:id', async (request, response) => {
  await handleDeleteById(response, 'Projects', request.params.id, 'Project');
});

app.post('/api/leadership', async (request, response) => {
  const payload = validateLeadershipPayload(request.body);

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        INSERT INTO LeadershipExperience (title, organization, start_date, end_date, description)
        VALUES (?, ?, ?, ?, ?)
      `,
      [payload.title, payload.organization, payload.startDate, payload.endDate, payload.description]
    );

    response.status(201).json({ id: result.lastID, message: 'Leadership entry created successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to create leadership entry.' });
  }
});

app.put('/api/leadership/:id', async (request, response) => {
  const recordId = getResourceId(request.params.id);
  const payload = validateLeadershipPayload(request.body);

  if (!recordId) {
    response.status(400).json({ error: 'A valid leadership id is required.' });
    return;
  }

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        UPDATE LeadershipExperience
        SET title = ?, organization = ?, start_date = ?, end_date = ?, description = ?
        WHERE id = ?
      `,
      [payload.title, payload.organization, payload.startDate, payload.endDate, payload.description, recordId]
    );

    if (result.changes === 0) {
      response.status(404).json({ error: 'Leadership entry not found.' });
      return;
    }

    response.status(200).json({ message: 'Leadership entry updated successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to update leadership entry.' });
  }
});

app.delete('/api/leadership/:id', async (request, response) => {
  await handleDeleteById(response, 'LeadershipExperience', request.params.id, 'Leadership entry');
});

app.post('/api/skills', async (request, response) => {
  const payload = validateSkillPayload(request.body);

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        INSERT INTO Skills (category, skill_name)
        VALUES (?, ?)
      `,
      [payload.category, payload.skillName]
    );

    response.status(201).json({ id: result.lastID, message: 'Skill created successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to create skill.' });
  }
});

app.put('/api/skills/:id', async (request, response) => {
  const recordId = getResourceId(request.params.id);
  const payload = validateSkillPayload(request.body);

  if (!recordId) {
    response.status(400).json({ error: 'A valid skill id is required.' });
    return;
  }

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        UPDATE Skills
        SET category = ?, skill_name = ?
        WHERE id = ?
      `,
      [payload.category, payload.skillName, recordId]
    );

    if (result.changes === 0) {
      response.status(404).json({ error: 'Skill not found.' });
      return;
    }

    response.status(200).json({ message: 'Skill updated successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to update skill.' });
  }
});

app.delete('/api/skills/:id', async (request, response) => {
  await handleDeleteById(response, 'Skills', request.params.id, 'Skill');
});

app.post('/api/certifications', async (request, response) => {
  const payload = validateCertificationPayload(request.body);

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        INSERT INTO Certifications (name, issuer, date_earned)
        VALUES (?, ?, ?)
      `,
      [payload.name, payload.issuer, payload.dateEarned]
    );

    response.status(201).json({ id: result.lastID, message: 'Certification created successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to create certification.' });
  }
});

app.put('/api/certifications/:id', async (request, response) => {
  const recordId = getResourceId(request.params.id);
  const payload = validateCertificationPayload(request.body);

  if (!recordId) {
    response.status(400).json({ error: 'A valid certification id is required.' });
    return;
  }

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        UPDATE Certifications
        SET name = ?, issuer = ?, date_earned = ?
        WHERE id = ?
      `,
      [payload.name, payload.issuer, payload.dateEarned, recordId]
    );

    if (result.changes === 0) {
      response.status(404).json({ error: 'Certification not found.' });
      return;
    }

    response.status(200).json({ message: 'Certification updated successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to update certification.' });
  }
});

app.delete('/api/certifications/:id', async (request, response) => {
  await handleDeleteById(response, 'Certifications', request.params.id, 'Certification');
});

app.post('/api/awards', async (request, response) => {
  const payload = validateAwardPayload(request.body);

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        INSERT INTO Awards (title, date_received, description)
        VALUES (?, ?, ?)
      `,
      [payload.title, payload.dateReceived, payload.description]
    );

    response.status(201).json({ id: result.lastID, message: 'Award created successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to create award.' });
  }
});

app.put('/api/awards/:id', async (request, response) => {
  const recordId = getResourceId(request.params.id);
  const payload = validateAwardPayload(request.body);

  if (!recordId) {
    response.status(400).json({ error: 'A valid award id is required.' });
    return;
  }

  if (payload.error) {
    response.status(400).json({ error: payload.error });
    return;
  }

  try {
    const result = await runStatement(
      `
        UPDATE Awards
        SET title = ?, date_received = ?, description = ?
        WHERE id = ?
      `,
      [payload.title, payload.dateReceived, payload.description, recordId]
    );

    if (result.changes === 0) {
      response.status(404).json({ error: 'Award not found.' });
      return;
    }

    response.status(200).json({ message: 'Award updated successfully.' });
  } catch (error) {
    response.status(500).json({ error: 'Failed to update award.' });
  }
});

app.delete('/api/awards/:id', async (request, response) => {
  await handleDeleteById(response, 'Awards', request.params.id, 'Award');
});

// Update the single education record used by the SPA.
app.put('/api/education', async (request, response) => {
  const { university, degree_level: degreeLevel, degree_name: degreeName, gpa } = request.body;

  if (![university, degreeLevel, degreeName].every((value) => typeof value === 'string' && value.trim())) {
    response.status(400).json({
      error: 'university, degree_level, and degree_name are required strings.'
    });
    return;
  }

  if (gpa !== undefined && typeof gpa !== 'string') {
    response.status(400).json({
      error: 'gpa must be a string when provided.'
    });
    return;
  }

  try {
    await runStatement('DELETE FROM Education');
    await runStatement(
      `
        INSERT INTO Education (university, degree_level, degree_name, gpa)
        VALUES (?, ?, ?, ?)
      `,
      [university.trim(), degreeLevel.trim(), degreeName.trim(), (gpa || '').trim()]
    );

    response.status(200).json({
      message: 'Education saved successfully.'
    });
  } catch (error) {
    response.status(500).json({
      error: 'Failed to save education.'
    });
  }
});

// Update the single profile record used by the SPA.
app.put('/api/profile', async (request, response) => {
  const {
    full_name: fullName,
    email,
    phone,
    link_1: link1,
    link_2: link2,
    professional_statement: professionalStatement
  } = request.body;

  if (![fullName, email, phone, link1, link2, professionalStatement].every((value) => typeof value === 'string')) {
    response.status(400).json({
      error: 'full_name, email, phone, link_1, link_2, and professional_statement are required strings.'
    });
    return;
  }

  try {
    await runStatement('DELETE FROM ResumeProfile');
    await runStatement(
      `
        INSERT INTO ResumeProfile (full_name, email, phone, link_1, link_2, professional_statement)
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        fullName.trim(),
        email.trim(),
        phone.trim(),
        link1.trim(),
        link2.trim(),
        professionalStatement.trim()
      ]
    );

    response.status(200).json({
      message: 'Personal information and professional statement saved successfully.'
    });
  } catch (error) {
    response.status(500).json({
      error: 'Failed to save profile.'
    });
  }
});

// Replace all stored professional experience rows from the SPA editor.
app.put('/api/jobs', async (request, response) => {
  const { jobs } = request.body;

  if (!Array.isArray(jobs)) {
    response.status(400).json({
      error: 'jobs must be an array.'
    });
    return;
  }

  for (const job of jobs) {
    if (
      typeof job.title !== 'string' ||
      typeof job.company !== 'string' ||
      typeof job.start_date !== 'string' ||
      typeof job.end_date !== 'string' ||
      typeof job.responsibilities !== 'string'
    ) {
      response.status(400).json({
        error: 'Each job must include string values for title, company, start_date, end_date, and responsibilities.'
      });
      return;
    }
  }

  try {
    await runStatement('DELETE FROM Jobs');

    for (const job of jobs) {
      await runStatement(
        `
          INSERT INTO Jobs (title, company, start_date, end_date, responsibilities)
          VALUES (?, ?, ?, ?, ?)
        `,
        [
          job.title.trim(),
          job.company.trim(),
          job.start_date.trim(),
          job.end_date.trim() || null,
          job.responsibilities.trim()
        ]
      );
    }

    response.status(200).json({
      message: 'Professional experience saved successfully.'
    });
  } catch (error) {
    response.status(500).json({
      error: 'Failed to save professional experience.'
    });
  }
});

// Replace all stored projects from the SPA editor.
app.put('/api/projects', async (request, response) => {
  const { projects } = request.body;

  if (!Array.isArray(projects)) {
    response.status(400).json({
      error: 'projects must be an array.'
    });
    return;
  }

  for (const project of projects) {
    if (typeof project.name !== 'string' || typeof project.description !== 'string') {
      response.status(400).json({
        error: 'Each project must include string values for name and description.'
      });
      return;
    }
  }

  try {
    await runStatement('DELETE FROM Projects');

    for (const project of projects) {
      await runStatement(
        `
          INSERT INTO Projects (name, description)
          VALUES (?, ?)
        `,
        [project.name.trim(), project.description.trim()]
      );
    }

    response.status(200).json({
      message: 'Projects saved successfully.'
    });
  } catch (error) {
    response.status(500).json({
      error: 'Failed to save projects.'
    });
  }
});

// Replace all stored skills using grouped skill lines from the SPA editor.
app.put('/api/skills', async (request, response) => {
  const { skill_lines: skillLines } = request.body;

  if (!Array.isArray(skillLines)) {
    response.status(400).json({
      error: 'skill_lines must be an array.'
    });
    return;
  }

  const flattenedSkills = [];

  for (const line of skillLines) {
    if (typeof line.category !== 'string' || typeof line.skills_text !== 'string') {
      response.status(400).json({
        error: 'Each skill line must include string values for category and skills_text.'
      });
      return;
    }

    const parsedSkills = line.skills_text
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean);

    for (const skillName of parsedSkills) {
      flattenedSkills.push({
        category: line.category.trim(),
        skill_name: skillName
      });
    }
  }

  try {
    await runStatement('DELETE FROM Skills');

    for (const skill of flattenedSkills) {
      await runStatement(
        `
          INSERT INTO Skills (category, skill_name)
          VALUES (?, ?)
        `,
        [skill.category, skill.skill_name]
      );
    }

    response.status(200).json({
      message: 'Skills saved successfully.'
    });
  } catch (error) {
    response.status(500).json({
      error: 'Failed to save skills.'
    });
  }
});

// Replace all stored leadership and volunteer entries from the SPA editor.
app.put('/api/leadership', async (request, response) => {
  const { leadership } = request.body;

  if (!Array.isArray(leadership)) {
    response.status(400).json({
      error: 'leadership must be an array.'
    });
    return;
  }

  for (const entry of leadership) {
    if (
      typeof entry.title !== 'string' ||
      typeof entry.organization !== 'string' ||
      typeof entry.start_date !== 'string' ||
      typeof entry.end_date !== 'string' ||
      typeof entry.description !== 'string'
    ) {
      response.status(400).json({
        error: 'Each leadership entry must include string values for title, organization, start_date, end_date, and description.'
      });
      return;
    }
  }

  try {
    await runStatement('DELETE FROM LeadershipExperience');

    for (const entry of leadership) {
      await runStatement(
        `
          INSERT INTO LeadershipExperience (title, organization, start_date, end_date, description)
          VALUES (?, ?, ?, ?, ?)
        `,
        [
          entry.title.trim(),
          entry.organization.trim(),
          entry.start_date.trim(),
          entry.end_date.trim() || null,
          entry.description.trim()
        ]
      );
    }

    response.status(200).json({
      message: 'Leadership and volunteer experience saved successfully.'
    });
  } catch (error) {
    response.status(500).json({
      error: 'Failed to save leadership and volunteer experience.'
    });
  }
});

// Replace all stored certifications from the SPA editor.
app.put('/api/certifications', async (request, response) => {
  const { certifications } = request.body;

  if (!Array.isArray(certifications)) {
    response.status(400).json({
      error: 'certifications must be an array.'
    });
    return;
  }

  for (const certification of certifications) {
    if (
      typeof certification.name !== 'string' ||
      typeof certification.issuer !== 'string' ||
      typeof certification.date_earned !== 'string'
    ) {
      response.status(400).json({
        error: 'Each certification must include string values for name, issuer, and date_earned.'
      });
      return;
    }
  }

  try {
    await runStatement('DELETE FROM Certifications');

    for (const certification of certifications) {
      await runStatement(
        `
          INSERT INTO Certifications (name, issuer, date_earned)
          VALUES (?, ?, ?)
        `,
        [
          certification.name.trim(),
          certification.issuer.trim(),
          certification.date_earned.trim()
        ]
      );
    }

    response.status(200).json({
      message: 'Certifications saved successfully.'
    });
  } catch (error) {
    response.status(500).json({
      error: 'Failed to save certifications.'
    });
  }
});

// Replace all stored awards from the SPA editor.
app.put('/api/awards', async (request, response) => {
  const { awards } = request.body;

  if (!Array.isArray(awards)) {
    response.status(400).json({
      error: 'awards must be an array.'
    });
    return;
  }

  for (const award of awards) {
    if (
      typeof award.title !== 'string' ||
      typeof award.date_received !== 'string' ||
      typeof award.description !== 'string'
    ) {
      response.status(400).json({
        error: 'Each award must include string values for title, date_received, and description.'
      });
      return;
    }
  }

  try {
    await runStatement('DELETE FROM Awards');

    for (const award of awards) {
      await runStatement(
        `
          INSERT INTO Awards (title, date_received, description)
          VALUES (?, ?, ?)
        `,
        [
          award.title.trim(),
          award.date_received.trim(),
          award.description.trim()
        ]
      );
    }

    response.status(200).json({
      message: 'Awards saved successfully.'
    });
  } catch (error) {
    response.status(500).json({
      error: 'Failed to save awards.'
    });
  }
});

// Return minimal settings metadata without exposing the saved API key value.
app.get('/api/settings', async (request, response) => {
  try {
    const settingsRow = await getSettingsRow();

    response.status(200).json([
      {
        has_gemini_api_key: Boolean(settingsRow?.gemini_api_key?.trim())
      }
    ]);
  } catch (error) {
    response.status(500).json({
      error: 'Failed to retrieve settings.'
    });
  }
});

// Save or replace the Gemini API key used for AI suggestions.
app.put('/api/settings', async (request, response) => {
  const { gemini_api_key: geminiApiKey } = request.body;

  if (typeof geminiApiKey !== 'string') {
    response.status(400).json({
      error: 'gemini_api_key is required and must be a string.'
    });
    return;
  }

  const trimmedKey = geminiApiKey.trim();

  if (trimmedKey.length > 255) {
    response.status(400).json({
      error: 'gemini_api_key must be 255 characters or fewer.'
    });
    return;
  }

  try {
    const settingsRow = await getSettingsRow();

    if (settingsRow?.id) {
      await runStatement(
        `
          UPDATE Settings
          SET gemini_api_key = ?
          WHERE id = ?
        `,
        [trimmedKey, settingsRow.id]
      );
    } else {
      await runStatement(
        `
          INSERT INTO Settings (gemini_api_key)
          VALUES (?)
        `,
        [trimmedKey]
      );
    }

    response.status(200).json({
      message: trimmedKey
        ? 'Gemini API key saved successfully.'
        : 'Gemini API key cleared successfully.'
    });
  } catch (error) {
    response.status(500).json({
      error: 'Failed to save settings.'
    });
  }
});

// Generate AI resume suggestions with Gemini using the configured API key.
app.post('/api/ai/suggest', async (request, response) => {
  const { prompt } = request.body;

  if (typeof prompt !== 'string') {
    response.status(400).json({
      error: 'Prompt is required and must be a string.'
    });
    return;
  }

  const trimmedPrompt = prompt.trim();

  if (trimmedPrompt.length === 0) {
    response.status(400).json({
      error: 'Prompt cannot be empty.'
    });
    return;
  }

  if (trimmedPrompt.length > 12000) {
    response.status(400).json({
      error: 'Prompt is too long. Please keep it under 12,000 characters.'
    });
    return;
  }

  try {
    const geminiApiKey = await resolveGeminiApiKey();

    if (!geminiApiKey) {
      response.status(500).json({
        error: 'Gemini API key is not configured.'
      });
      return;
    }

    const genAI = new GoogleGenerativeAI(geminiApiKey);
    const model = genAI.getGenerativeModel({ model: geminiModelName });
    const result = await model.generateContent(trimmedPrompt);
    const suggestion = result.response.text().trim();

    if (!suggestion) {
      response.status(500).json({
        error: 'Gemini did not return a usable suggestion.'
      });
      return;
    }

    response.status(200).json({
      suggestion,
      model: geminiModelName
    });
  } catch (error) {
    console.error('Gemini suggestion request failed:', {
      message: error.message,
      status: error.status,
      stack: error.stack,
      details: error.errorDetails || error.details || null
    });
    const statusCode = Number.isInteger(error.status) ? error.status : 500;
    const clientMessage = statusCode === 429
      ? 'The Gemini API key has reached its current quota limit.'
      : (error.message || 'Failed to generate an AI suggestion.');

    response.status(statusCode).json({
      error: clientMessage
    });
  }
});

app.use('/api', (request, response) => {
  response.status(404).json({
    error: `API route not found: ${request.method} ${request.originalUrl}`
  });
});

app.use((error, request, response, next) => {
  if (!request.originalUrl.startsWith('/api/')) {
    next(error);
    return;
  }

  console.error('API middleware error:', {
    message: error.message,
    stack: error.stack
  });

  response.status(500).json({
    error: error.message || 'An unexpected API error occurred.'
  });
});

app.listen(port, () => {
  console.log(`Resu-maker server is running on port ${port}`);
});

function getResourceId(idValue) {
  const id = Number.parseInt(idValue, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function handleDeleteById(response, tableName, idValue, resourceLabel) {
  const recordId = getResourceId(idValue);

  if (!recordId) {
    response.status(400).json({ error: `A valid ${resourceLabel.toLowerCase()} id is required.` });
    return;
  }

  try {
    const result = await runStatement(`DELETE FROM ${tableName} WHERE id = ?`, [recordId]);

    if (result.changes === 0) {
      response.status(404).json({ error: `${resourceLabel} not found.` });
      return;
    }

    response.status(200).json({ message: `${resourceLabel} deleted successfully.` });
  } catch (error) {
    response.status(500).json({ error: `Failed to delete ${resourceLabel.toLowerCase()}.` });
  }
}

function validateEducationPayload(body) {
  const university = body?.university?.trim?.() || '';
  const degreeLevel = body?.degree_level?.trim?.() || '';
  const degreeName = body?.degree_name?.trim?.() || '';
  const gpa = typeof body?.gpa === 'string' ? body.gpa.trim() : '';

  if (!university || !degreeLevel || !degreeName) {
    return { error: 'university, degree_level, and degree_name are required strings.' };
  }

  return { university, degreeLevel, degreeName, gpa };
}

function validateJobPayload(body) {
  const title = body?.title?.trim?.() || '';
  const company = body?.company?.trim?.() || '';
  const startDate = body?.start_date?.trim?.() || '';
  const endDate = typeof body?.end_date === 'string' ? body.end_date.trim() : '';
  const responsibilities = body?.responsibilities?.trim?.() || '';

  if (!title || !company || !startDate || typeof body?.responsibilities !== 'string') {
    return { error: 'title, company, start_date, and responsibilities are required strings.' };
  }

  return { title, company, startDate, endDate: endDate || null, responsibilities };
}

function validateProjectPayload(body) {
  const name = body?.name?.trim?.() || '';
  const description = body?.description?.trim?.() || '';

  if (!name || typeof body?.description !== 'string') {
    return { error: 'name and description are required strings.' };
  }

  return { name, description };
}

function validateLeadershipPayload(body) {
  const title = body?.title?.trim?.() || '';
  const organization = body?.organization?.trim?.() || '';
  const startDate = body?.start_date?.trim?.() || '';
  const endDate = typeof body?.end_date === 'string' ? body.end_date.trim() : '';
  const description = body?.description?.trim?.() || '';

  if (!title || !organization || !startDate || typeof body?.description !== 'string') {
    return { error: 'title, organization, start_date, and description are required strings.' };
  }

  return { title, organization, startDate, endDate: endDate || null, description };
}

function validateSkillPayload(body) {
  const category = typeof body?.category === 'string' ? body.category.trim() : '';
  const skillName = body?.skill_name?.trim?.() || '';

  if (!skillName) {
    return { error: 'skill_name is required and must be a string.' };
  }

  return { category, skillName };
}

function validateCertificationPayload(body) {
  const name = body?.name?.trim?.() || '';
  const issuer = body?.issuer?.trim?.() || '';
  const dateEarned = body?.date_earned?.trim?.() || '';

  if (!name || !issuer || !dateEarned) {
    return { error: 'name, issuer, and date_earned are required strings.' };
  }

  return { name, issuer, dateEarned };
}

function validateAwardPayload(body) {
  const title = body?.title?.trim?.() || '';
  const dateReceived = body?.date_received?.trim?.() || '';
  const description = body?.description?.trim?.() || '';

  if (!title || !dateReceived || typeof body?.description !== 'string') {
    return { error: 'title, date_received, and description are required strings.' };
  }

  return { title, dateReceived, description };
}

function getSettingsRow() {
  return new Promise((resolve, reject) => {
    db.get(
      `
        SELECT id, gemini_api_key
        FROM Settings
        ORDER BY id DESC
        LIMIT 1
      `,
      [],
      (error, row) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(row);
      }
    );
  });
}

async function resolveGeminiApiKey() {
  const settingsRow = await getSettingsRow();
  const storedKey = settingsRow?.gemini_api_key?.trim();
  const environmentKey = process.env.GEMINI_API_KEY?.trim();

  return storedKey || environmentKey || '';
}

function runStatement(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(error) {
      if (error) {
        reject(error);
        return;
      }

      resolve(this);
    });
  });
}
