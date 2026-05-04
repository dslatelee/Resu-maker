/**
 * AI-generated with review for Structura CV.
 * This script initializes the SQLite database and seeds starter data.
 */

const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
require('dotenv').config({ quiet: true });

const databasePath = path.resolve(
  process.cwd(),
  process.env.DB_PATH || path.join('db', 'resume_builder.sqlite')
);
const dbDirectory = path.dirname(databasePath);

fs.mkdirSync(dbDirectory, { recursive: true });

const db = new sqlite3.Database(databasePath, (error) => {
  if (error) {
    console.error('Failed to open database:', error.message);
    process.exit(1);
  }
});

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

function getRow(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(row);
    });
  });
}

async function createTables() {
  await runStatement(`
    CREATE TABLE IF NOT EXISTS Jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT,
      responsibilities TEXT NOT NULL
    )
  `);

  await runStatement(`
    CREATE TABLE IF NOT EXISTS ResumeProfile (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      link_1 TEXT NOT NULL,
      link_2 TEXT NOT NULL,
      professional_statement TEXT NOT NULL
    )
  `);

  await runStatement(`
    CREATE TABLE IF NOT EXISTS Skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      skill_name TEXT NOT NULL
    )
  `);

  await runStatement(`
    CREATE TABLE IF NOT EXISTS Education (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      university TEXT NOT NULL,
      degree_level TEXT NOT NULL,
      degree_name TEXT NOT NULL,
      gpa TEXT
    )
  `);

  await runStatement(`
    CREATE TABLE IF NOT EXISTS Projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL
    )
  `);

  await runStatement(`
    CREATE TABLE IF NOT EXISTS LeadershipExperience (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      organization TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT,
      description TEXT NOT NULL
    )
  `);

  await runStatement(`
    CREATE TABLE IF NOT EXISTS Certifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      issuer TEXT NOT NULL,
      date_earned TEXT NOT NULL
    )
  `);

  await runStatement(`
    CREATE TABLE IF NOT EXISTS Awards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      date_received TEXT NOT NULL,
      description TEXT NOT NULL
    )
  `);

  await runStatement(`
    CREATE TABLE IF NOT EXISTS Settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gemini_api_key TEXT
    )
  `);
}

async function seedTable(tableName, insertSql, rows) {
  const result = await getRow(`SELECT COUNT(*) AS total FROM ${tableName}`);

  if (result.total > 0) {
    return;
  }

  for (const row of rows) {
    await runStatement(insertSql, row);
  }
}

async function seedData() {
  await seedTable(
    'ResumeProfile',
    `
      INSERT INTO ResumeProfile (full_name, email, phone, link_1, link_2, professional_statement)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      [
        'Bill Smith',
        'bill.smith@vanderbilt.edu',
        '(615) 555-0184',
        'linkedin.com/in/bill-smith',
        'github.com/billsmith',
        'Computer Science student at Vanderbilt University with hands-on experience building accessible web applications and campus-facing technical tools. Interested in software engineering internships focused on full-stack development and user-centered product work.'
      ]
    ]
  );

  await seedTable(
    'Jobs',
    `
      INSERT INTO Jobs (title, company, start_date, end_date, responsibilities)
      VALUES (?, ?, ?, ?, ?)
    `,
    [
      [
        'Technology Assistant',
        'Vanderbilt IT Desk',
        '2024-08-19',
        null,
        'Provided front-line technical support for student event spaces, classroom displays, and campus workstations.\nDocumented recurring hardware issues and helped reduce repeat support requests by creating quick-reference troubleshooting guides.\nCollaborated with staff to set up laptops, projectors, and audio equipment for student organization events.'
      ]
    ]
  );

  await seedTable(
    'Skills',
    `
      INSERT INTO Skills (category, skill_name)
      VALUES (?, ?)
    `,
    [
      ['Programming Languages', 'JavaScript'],
      ['Programming Languages', 'Node.js'],
      ['Web Development', 'Express'],
      ['Database', 'SQLite']
    ]
  );

  await seedTable(
    'Education',
    `
      INSERT INTO Education (university, degree_level, degree_name, gpa)
      VALUES (?, ?, ?, ?)
    `,
    [
      ['Vanderbilt University, Nashville, TN', 'Bachelor of Science', 'Computer Science', '3.82']
    ]
  );

  await seedTable(
    'Projects',
    `
      INSERT INTO Projects (name, description)
      VALUES (?, ?)
    `,
    [
      [
        'Campus Study Group Scheduler',
        'Built a single-page web app that helps students organize study sessions by course, meeting time, and location.\nCreated RESTful Node and Express endpoints with SQLite storage for groups, RSVPs, and meeting notes.\nImproved usability with accessible form labels, inline validation, and a mobile-friendly Bootstrap layout.'
      ]
    ]
  );

  await seedTable(
    'LeadershipExperience',
    `
      INSERT INTO LeadershipExperience (title, organization, start_date, end_date, description)
      VALUES (?, ?, ?, ?, ?)
    `,
    []
  );

  await seedTable(
    'Certifications',
    `
      INSERT INTO Certifications (name, issuer, date_earned)
      VALUES (?, ?, ?)
    `,
    [
      ['Responsive Web Design', 'freeCodeCamp', '2024-03-10'],
      ['JavaScript Algorithms and Data Structures', 'freeCodeCamp', '2024-04-02']
    ]
  );

  await seedTable(
    'Awards',
    `
      INSERT INTO Awards (title, date_received, description)
      VALUES (?, ?, ?)
    `,
    [
      [
        'Dean\'s List',
        '2024-12-15',
        'Recognized for academic excellence during the fall semester.'
      ],
      [
        'Hackathon Finalist',
        '2025-02-22',
        'Reached the finals with a resume-tailoring web application prototype.'
      ]
    ]
  );

  await seedTable(
    'Settings',
    `
      INSERT INTO Settings (gemini_api_key)
      VALUES (?)
    `,
    [
      [process.env.GEMINI_API_KEY || null]
    ]
  );
}

async function initializeDatabase() {
  try {
    await createTables();
    await seedData();
    console.log(`Database initialized successfully at ${databasePath}`);
  } catch (error) {
    console.error('Database initialization failed:', error.message);
    process.exitCode = 1;
  } finally {
    db.close((closeError) => {
      if (closeError) {
        console.error('Failed to close database connection:', closeError.message);
        process.exitCode = 1;
      }
    });
  }
}

initializeDatabase();
