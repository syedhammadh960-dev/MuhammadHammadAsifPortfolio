const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
// >>>>> Vercel Fix: Use the standard server-side build and VFS for robust font loading
const pdfMake = require('pdfmake/build/pdfmake.js');
const vfsFonts = require('pdfmake/build/vfs_fonts.js');
const path = require('path');
const nodemailer = require('nodemailer');
const multer = require('multer');

// =======================================================
// >>>>> PDFMAKE FONT CONFIGURATION (Vercel Compatible) <<<<<
// Vercel Serverless functions cannot easily read local font files from the disk.
// The fix is to use pdfmake's built-in Virtual File System (VFS) which contains Roboto.
pdfMake.vfs = vfsFonts.pdfMake.vfs;

const ACCENT_COLOR = '#8D1A39'; // Dark red/maroon color from the template header

const fontDefinition = {
    Roboto: {
        // These are now VFS references, not file paths. Use the file names from the vfs_fonts.js
        normal: 'Roboto-Regular.ttf',
        bold: 'Roboto-Medium.ttf',
        italics: 'Roboto-Italic.ttf',
        bolditalics: 'Roboto-MediumItalic.ttf'
    }
};
// =======================================================

// REQUIRE the mock data file here
const initialData = require('./database.json');

const app = express();
// The PORT constant is no longer needed as Vercel handles the port.

// Middleware
app.use(cors());
app.use(express.json());

// =======================================================
// >>>>> STATIC FILE SERVING CONFIGURATION <<<<<
const FRONTEND_BUILD_PATH = path.join(__dirname, 'dist');
app.use(express.static(FRONTEND_BUILD_PATH));
// =======================================================

/* ================= NEW: FILE UPLOAD CONFIG (Ephemeral storage) ================= */

const upload = multer({
    // Vercel uses a temporary, ephemeral filesystem for serverless functions.
    // This configuration writes the file to the temporary disk, which is immediately
    // cleaned up after the function response.
    storage: multer.diskStorage({
        destination: 'uploads/',
        filename: (req, file, cb) => {
            cb(null, Date.now() + '-' + file.originalname);
        }
    }),
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

/* ================= NEW: EMAIL CONFIG (Using Environment Variables) ================= */

const transporter = nodemailer.createTransport({
    service: 'Outlook365',
    auth: {
        // !!! CRITICAL CHANGE: Use environment variables for security !!!
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
    }
});

/* ================= NEW: CONTACT FORM API ================= */

app.post('/api/contact', upload.single('document'), async (req, res) => {
    try {
        const { email, message } = req.body;

        await transporter.sendMail({
            from: `"Portfolio Contact" <${process.env.MAIL_USER}>`,
            to: process.env.MAIL_USER, // Sending the email to yourself
            subject: '📩 New Portfolio Contact Message',
            text: `
Sender Email: ${email}

Message:
${message}
            `,
            attachments: req.file
                ? [{ filename: req.file.originalname, path: req.file.path }]
                : []
        });

        res.json({ success: true });
    } catch (err) {
        console.error('Email Error:', err);
        res.status(500).json({ success: false });
    }
});


// --- MongoDB Connection Setup ---
// !!! CRITICAL CHANGE: Use environment variable for MongoDB URI !!!
const mongoUri = process.env.MONGO_URI;

mongoose.connect(mongoUri)
    .then(() => {
        console.log('MongoDB connected successfully');
        // Data initialization runs on the "cold start" of the serverless function
        initializeData();

        // !!! CRITICAL CHANGE: app.listen is removed. Vercel handles the server. !!!
    })
    .catch(err => {
        console.error('MongoDB connection error:', err);
        // Process exit is still valid for a fatal error on cold start
        process.exit(1);
    });


// --- MongoDB Schemas & Model (Single Document Strategy) ---

const AboutSchema = new mongoose.Schema({
    name: String,
    title: String,
    university: String,
    semester: Number,
    experience: String,
    email: String,
    linkedin: String,
    github: String,
}, { _id: false });

const SkillsSchema = new mongoose.Schema({
    category: String,
    items: [{
        name: String,
        iconUrl: String
    }]
}, { _id: false });

const ProjectSchema = new mongoose.Schema({
    title: String,
    description: String,
    tech: [String]
}, { _id: false });

const PortfolioSchema = new mongoose.Schema({
    about: AboutSchema,
    skills: [SkillsSchema],
    projects: [ProjectSchema],
});

const Portfolio = mongoose.model('Portfolio', PortfolioSchema, 'hammadCollection');


// --- Data Initialization Function ---
async function initializeData() {
    try {
        const count = await Portfolio.countDocuments();
        if (count === 0) {
            console.log('Collection "hammadCollection" is empty. Inserting initial mock data...');
            await Portfolio.create(initialData);
            console.log('Initial portfolio data populated successfully.');
        } else {
            console.log(`Collection "hammadCollection" already contains ${count} document(s). Skipping initialization.`);
        }
    } catch (error) {
        console.error('Data initialization failed:', error);
    }
}


// --- API Endpoints ---

app.get('/api/portfolio', async (req, res) => {
    try {
        const portfolioDoc = await Portfolio.findOne();
        if (!portfolioDoc) {
            return res.status(404).json({ about: null, skills: [], projects: [] });
        }
        res.json({
            about: portfolioDoc.about || null,
            skills: portfolioDoc.skills || [],
            projects: portfolioDoc.projects || []
        });
    } catch (error) {
        console.error('Error fetching portfolio data:', error);
        res.status(500).send('Error fetching portfolio data');
    }
});


// PDF Generation Endpoint
app.get('/api/download-cv', async (req, res) => {
    try {
        const portfolioDoc = await Portfolio.findOne();

        if (!portfolioDoc || !portfolioDoc.about) {
            return res.status(404).send("Profile data not found.");
        }

        const about = portfolioDoc.about;
        const skills = portfolioDoc.skills || [];
        const projects = portfolioDoc.projects || [];


        // --- Content Generation Functions ---
        const projectList = projects.map(p => ({
            stack: [
                {
                    text: p.title,
                    style: 'projectTitle'
                },
                {
                    text: `Technologies: ${p.tech.join(', ')}`,
                    style: 'projectTech'
                },
                {
                    text: p.description,
                    margin: [0, 2, 0, 10],
                    fontSize: 9
                },
                // Line separator for projects (Fixed width of the right column content area)
                { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 330, y2: 0, lineWidth: 0.2, lineColor: '#BBBBBB' }], margin: [0, 5, 0, 10] },

            ],
        }));

        // --- Document Definition (dd) ---

        const dd = {
            content: [
                // ====================================
                // 1. HEADER (Name, Title, Contact)
                // ====================================
                {
                    columns: [
                        // Colored box on the left (matches template style)
                        {
                            width: 10,
                            stack: [
                                {
                                    canvas: [{ type: 'rect', x: 0, y: 0, w: 10, h: 60, color: ACCENT_COLOR }],
                                }
                            ]
                        },
                        // Name and Title
                        {
                            width: 300,
                            stack: [
                                { text: about.name.toUpperCase(), style: 'header' },
                                { text: about.title, style: 'subheader' }
                            ],
                            margin: [10, 0, 0, 0]
                        },
                        // Contact Info on the right
                        {
                            width: '*',
                            stack: [
                                { text: `Email: ${about.email}`, style: 'contact' },
                                { text: `LinkedIn: ${about.linkedin}`, style: 'contact' },
                                { text: `GitHub: ${about.github || ''}`, style: 'contact' }
                            ],
                            alignment: 'right',
                            margin: [0, 8, 0, 0]
                        }
                    ],
                    margin: [0, 0, 0, 20]
                },

                // ====================================
                // 2. TWO COLUMN LAYOUT (Separated by columnGap)
                // ====================================
                {
                    columns: [
                        // --- LEFT COLUMN (30% - Skills & Education) ---
                        {
                            width: '30%',
                            stack: [
                                // Education Section
                                { text: 'EDUCATION', style: 'sectionHeaderLeft' },
                                {
                                    text: [
                                        { text: `${about.university}`, bold: true, color: '#000000', fontSize: 10 },
                                        { text: '\nBachelor of Science in Computer Science (BSCS)', fontSize: 9 },
                                        { text: `\nCurrent: Semester ${about.semester}`, fontSize: 9, color: '#444444' }
                                    ],
                                    margin: [0, 5, 0, 15]
                                },
                                // Separator Line after education
                                { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 150, y2: 0, lineWidth: 0.2, lineColor: '#BBBBBB' }], margin: [0, 5, 0, 15] },

                                // >>>>> SKILLS SECTION (REVERTED TO STRUCTURED VIEW) <<<<<
                                { text: 'TECHNICAL EXPERTISE', style: 'sectionHeaderLeft' },
                                ...skills.map(s => ([
                                    { text: s.category, bold: true, color: '#000000', margin: [0, 5, 0, 2], fontSize: 10 },
                                    { ul: s.items.map(item => item.name), margin: [5, 0, 0, 5], fontSize: 9 }
                                ])).flat(),
                                // Separator Line after skills
                                { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 150, y2: 0, lineWidth: 0.2, lineColor: '#BBBBBB' }], margin: [0, 5, 0, 15] },
                            ]
                        },

                        // --- RIGHT COLUMN (70% - Summary & Projects) ---
                        {
                            width: '*', // Takes remaining space
                            stack: [
                                // Professional Summary Section
                                { text: 'PROFESSIONAL SUMMARY', style: 'sectionHeaderRight' },
                                {
                                    text: about.experience,
                                    margin: [0, 5, 0, 15],
                                    fontSize: 10,
                                    lineHeight: 1.2
                                },
                                // Separator Line after summary (Fixed width of the right column content area)
                                { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 330, y2: 0, lineWidth: 0.5, lineColor: '#BBBBBB' }], margin: [0, 5, 0, 15] },

                                // Projects Section
                                { text: 'SELECTED PROJECTS', style: 'sectionHeaderRight' },
                                // List of projects already includes separators
                                ...projectList
                            ]
                        }
                    ],
                    columnGap: 20 // Increased gap for separation
                }
            ],
            // ====================================
            // STYLES
            // ====================================
            styles: {
                // Header (Name)
                header: { fontSize: 24, bold: true, color: '#000000', margin: [0, 5, 0, 0] },
                // Subheader (Title)
                subheader: { fontSize: 12, color: ACCENT_COLOR, margin: [0, 2, 0, 0] },
                // Contact Info
                contact: { fontSize: 8, color: '#444444', margin: [0, 2, 0, 0] },

                // Left Column Headers (Uppercase, Bold, Black)
                sectionHeaderLeft: { fontSize: 10, bold: true, margin: [0, 5, 0, 5], color: '#000000' },

                // Right Column Headers (Uppercase, Bold, Black, with Underline)
                sectionHeaderRight: { fontSize: 12, bold: true, margin: [0, 0, 0, 5], color: '#000000', decoration: 'underline', decorationColor: ACCENT_COLOR },

                // Project Styling
                projectTitle: { fontSize: 10, bold: true, color: ACCENT_COLOR, margin: [0, 5, 0, 0] },
                projectTech: { fontSize: 8, color: '#444444', margin: [0, 1, 0, 2] }
            },
            defaultStyle: {
                font: 'Roboto',
                fontSize: 9,
                color: '#333333' // Default text color is a dark grey
            }
        };

        // >>>>> Vercel Fix: Use pdfMake.createPdfKitDocument directly with fontDefinition
        const pdfDoc = pdfMake.createPdfKitDocument(dd, fontDefinition);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="Hammad Asif\'s cv.pdf"');

        pdfDoc.pipe(res);
        pdfDoc.end();

    } catch (error) {
        console.error('PDF Generation Error:', error);
        res.status(500).send('Error generating CV PDF');
    }
});


// =======================================================
// >>>>> CATCH-ALL ROUTE (Handles frontend routing) <<<<<
// Any non-API route is served by index.html to allow client-side routing.
app.get('*', (req, res) => {
    // Check if the request is for an existing static file in /dist, if not,
    // this will serve index.html for all other paths, fixing 404s on refresh.
    if (req.url.startsWith('/api/') || req.url.includes('.')) {
        // Skip serving index.html for API calls or direct file requests (e.g., .css, .js)
        return;
    }
    res.sendFile(path.join(FRONTEND_BUILD_PATH, 'index.html'));
});
// =======================================================


// !!! CRITICAL CHANGE: Export the app instance for Vercel Serverless Function !!!
module.exports = app;