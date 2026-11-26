import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';

import { readDb, writeDb } from './app/Services/DatabaseService.js';
import { authMiddleware, generateToken } from './app/Http/Middleware/Auth.js';
import { DocumentExtractionService } from './app/Services/DocumentExtractionService.js';
import { BusinessResearchService } from './app/Services/BusinessResearchService.js';
import { GeminiService } from './app/Services/GeminiService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false
});

app.use(limiter);
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Storage config
const uploadDir = path.resolve('storage/app/public/documents');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_'));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedMimes.includes(file.mimetype) || file.originalname.match(/\.(pdf|jpe?g|png|webp|docx?|txt)$/i)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, JPG, PNG, WEBP, DOCX, and TXT are supported.'));
    }
  }
});

// Services
const researchService = new BusinessResearchService();
const geminiService = new GeminiService();

// ==========================================
// 1. AUTHENTICATION MODULE
// ==========================================

app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(422).json({ message: 'Name, email, and password are required.' });
    }

    const db = readDb();
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(422).json({ message: 'User with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: db.users.length > 0 ? Math.max(...db.users.map(u => u.id)) + 1 : 1,
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDb(db);

    const token = generateToken(newUser);
    return res.status(201).json({
      message: 'Registration successful',
      token,
      user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(422).json({ message: 'Email and password are required.' });
    }

    const db = readDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = generateToken(user);
    return res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.post('/api/logout', authMiddleware, (req, res) => {
  return res.json({ message: 'Logged out successfully.' });
});

app.get('/api/user', authMiddleware, (req, res) => {
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });

  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  });
});

// ==========================================
// 2. BUSINESS MANAGEMENT MODULE
// ==========================================

app.get('/api/businesses', authMiddleware, (req, res) => {
  const db = readDb();
  const userBusinesses = db.businesses.filter(b => b.user_id === req.user.id && !b.deleted_at);
  return res.json(userBusinesses);
});

app.post('/api/businesses', authMiddleware, (req, res) => {
  try {
    const { name, category, city, address, description, phone, email, website_url, google_business_url, social_links } = req.body;
    if (!name || !category || !city) {
      return res.status(422).json({ message: 'Business name, category, and city are mandatory.' });
    }

    const db = readDb();
    const newId = db.businesses.length > 0 ? Math.max(...db.businesses.map(b => b.id)) + 1 : 1;

    const newBusiness = {
      id: newId,
      user_id: req.user.id,
      name,
      category,
      city,
      address: address || null,
      description: description || null,
      phone: phone || null,
      email: email || null,
      website_url: website_url || null,
      google_business_url: google_business_url || null,
      status: 'draft',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null
    };

    db.businesses.push(newBusiness);

    // Save social links
    if (social_links && Array.isArray(social_links)) {
      social_links.forEach(link => {
        if (link.url) {
          db.business_social_links.push({
            id: db.business_social_links.length + 1,
            business_id: newId,
            platform: link.platform || 'other',
            url: link.url,
            is_accessible: true,
            created_at: new Date().toISOString()
          });
        }
      });
    }

    writeDb(db);
    return res.status(201).json(newBusiness);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.get('/api/businesses/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const business = db.businesses.find(b => b.id === Number(req.params.id) && b.user_id === req.user.id && !b.deleted_at);
  if (!business) return res.status(404).json({ message: 'Business not found.' });

  const socialLinks = db.business_social_links.filter(s => s.business_id === business.id);
  const documents = db.uploaded_documents.filter(d => d.business_id === business.id);
  const sources = db.research_sources.filter(s => s.business_id === business.id);
  const conflicts = db.fact_conflicts.filter(c => c.business_id === business.id);
  const questions = db.clarification_questions.filter(q => q.business_id === business.id);
  const websites = db.websites.filter(w => w.business_id === business.id && !w.deleted_at);

  return res.json({
    ...business,
    social_links: socialLinks,
    documents,
    sources,
    conflicts,
    questions,
    websites
  });
});

app.put('/api/businesses/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const index = db.businesses.findIndex(b => b.id === Number(req.params.id) && b.user_id === req.user.id);
  if (index === -1) return res.status(404).json({ message: 'Business not found.' });

  const current = db.businesses[index];
  const updated = {
    ...current,
    ...req.body,
    id: current.id,
    user_id: current.user_id,
    updated_at: new Date().toISOString()
  };

  db.businesses[index] = updated;
  writeDb(db);
  return res.json(updated);
});

// ==========================================
// 3. DOCUMENT EXTRACTION & UPLOADS
// ==========================================

app.post('/api/businesses/:id/documents', authMiddleware, upload.array('files', 10), async (req, res) => {
  try {
    const db = readDb();
    const business = db.businesses.find(b => b.id === Number(req.params.id) && b.user_id === req.user.id);
    if (!business) return res.status(404).json({ message: 'Business not found.' });

    if (!req.files || req.files.length === 0) {
      return res.status(422).json({ message: 'No files were uploaded.' });
    }

    const uploadedRecords = [];

    for (const file of req.files) {
      const docId = db.uploaded_documents.length > 0 ? Math.max(...db.uploaded_documents.map(d => d.id)) + 1 : 1;
      const docRecord = {
        id: docId,
        business_id: business.id,
        original_filename: file.originalname,
        stored_path: file.path,
        mime_type: file.mimetype,
        file_size: file.size,
        document_type: req.body.document_type || 'general',
        extraction_status: 'processing',
        error_message: null,
        created_at: new Date().toISOString()
      };

      db.uploaded_documents.push(docRecord);

      // Extract content
      try {
        const extraction = await DocumentExtractionService.extract(file.path, file.originalname, file.mimetype);
        docRecord.extraction_status = 'completed';

        db.extracted_documents.push({
          id: db.extracted_documents.length + 1,
          uploaded_document_id: docId,
          business_id: business.id,
          raw_text: extraction.rawText,
          extracted_entities: extraction.extractedEntities,
          page_count: extraction.pageCount,
          created_at: new Date().toISOString()
        });

        // Add to research sources as a verified document source
        db.research_sources.push({
          id: db.research_sources.length + 1,
          business_id: business.id,
          source_url: null,
          source_type: 'document',
          title: `Uploaded File: ${file.originalname}`,
          retrieved_content: extraction.rawText.slice(0, 1500),
          verification_status: 'verified',
          retrieved_at: new Date().toISOString()
        });
      } catch (extractErr) {
        docRecord.extraction_status = 'failed';
        docRecord.error_message = extractErr.message;
      }

      uploadedRecords.push(docRecord);
    }

    writeDb(db);
    return res.status(201).json({
      message: 'Files processed successfully.',
      documents: uploadedRecords
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.get('/api/businesses/:id/documents', authMiddleware, (req, res) => {
  const db = readDb();
  const docs = db.uploaded_documents.filter(d => d.business_id === Number(req.params.id));
  return res.json(docs);
});

// ==========================================
// 4. RESEARCH & CONFLICT RESOLUTION
// ==========================================

app.post('/api/businesses/:id/research', authMiddleware, async (req, res) => {
  try {
    const db = readDb();
    const business = db.businesses.find(b => b.id === Number(req.params.id) && b.user_id === req.user.id);
    if (!business) return res.status(404).json({ message: 'Business not found.' });

    business.status = 'researching';
    writeDb(db);

    const socialLinks = db.business_social_links.filter(s => s.business_id === business.id);
    const researchResult = await researchService.conductResearch({ ...business, social_links: socialLinks });

    // Store sources
    researchResult.sources.forEach(src => {
      db.research_sources.push({
        id: db.research_sources.length + 1,
        business_id: business.id,
        source_url: src.source_url,
        source_type: src.source_type,
        title: src.title,
        retrieved_content: src.retrieved_content,
        verification_status: src.verification_status,
        retrieved_at: new Date().toISOString()
      });
    });

    // Store facts
    researchResult.discoveredFacts.forEach(fact => {
      db.business_facts.push({
        id: db.business_facts.length + 1,
        business_id: business.id,
        fact_key: fact.fact_key,
        fact_value: fact.fact_value,
        confidence_level: fact.confidence_level,
        is_confirmed_by_owner: fact.is_confirmed_by_owner,
        created_at: new Date().toISOString()
      });
    });

    // Store conflicts
    researchResult.conflicts.forEach(c => {
      db.fact_conflicts.push({
        id: db.fact_conflicts.length + 1,
        business_id: business.id,
        field_name: c.field_name,
        value_a: c.value_a,
        source_a_description: c.source_a_description,
        value_b: c.value_b,
        source_b_description: c.source_b_description,
        resolution_status: 'pending',
        resolved_value: null,
        created_at: new Date().toISOString()
      });
    });

    // Store questions
    researchResult.clarificationQuestions.forEach(q => {
      db.clarification_questions.push({
        id: db.clarification_questions.length + 1,
        business_id: business.id,
        category: q.category,
        question: q.question,
        options: q.options,
        owner_answer: null,
        is_answered: false,
        created_at: new Date().toISOString()
      });
    });

    business.status = 'researched';
    writeDb(db);

    return res.json({
      message: 'Research completed successfully.',
      sources_count: researchResult.sources.length,
      conflicts_count: researchResult.conflicts.length,
      questions_count: researchResult.clarificationQuestions.length
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.get('/api/businesses/:id/conflicts', authMiddleware, (req, res) => {
  const db = readDb();
  const conflicts = db.fact_conflicts.filter(c => c.business_id === Number(req.params.id));
  return res.json(conflicts);
});

app.post('/api/conflicts/:id/resolve', authMiddleware, (req, res) => {
  const { resolved_value } = req.body;
  if (!resolved_value) return res.status(422).json({ message: 'Resolved value is required.' });

  const db = readDb();
  const conflict = db.fact_conflicts.find(c => c.id === Number(req.params.id));
  if (!conflict) return res.status(404).json({ message: 'Conflict not found.' });

  conflict.resolution_status = 'resolved';
  conflict.resolved_value = resolved_value;

  // Update corresponding business field
  const business = db.businesses.find(b => b.id === conflict.business_id);
  if (business && conflict.field_name in business) {
    business[conflict.field_name] = resolved_value;
  }

  writeDb(db);
  return res.json({ message: 'Conflict resolved.', conflict });
});

app.get('/api/businesses/:id/questions', authMiddleware, (req, res) => {
  const db = readDb();
  const questions = db.clarification_questions.filter(q => q.business_id === Number(req.params.id));
  return res.json(questions);
});

app.post('/api/questions/:id/answer', authMiddleware, (req, res) => {
  const { owner_answer } = req.body;
  if (!owner_answer) return res.status(422).json({ message: 'Answer is required.' });

  const db = readDb();
  const question = db.clarification_questions.find(q => q.id === Number(req.params.id));
  if (!question) return res.status(404).json({ message: 'Question not found.' });

  question.owner_answer = owner_answer;
  question.is_answered = true;

  writeDb(db);
  return res.json({ message: 'Answer recorded.', question });
});

// ==========================================
// 5. WEBSITE GENERATION & AI INTEGRATION
// ==========================================

app.post('/api/businesses/:id/generate', authMiddleware, async (req, res) => {
  try {
    const db = readDb();
    const business = db.businesses.find(b => b.id === Number(req.params.id) && b.user_id === req.user.id);
    if (!business) return res.status(404).json({ message: 'Business not found.' });

    business.status = 'generating';
    writeDb(db);

    const sources = db.research_sources.filter(s => s.business_id === business.id);
    const extractedDocs = db.extracted_documents.filter(d => d.business_id === business.id);
    const questions = db.clarification_questions.filter(q => q.business_id === business.id);

    const aiResult = await geminiService.generateWebsite(
      business,
      { sources, clarificationQuestions: questions },
      extractedDocs
    );

    // Create website record
    const baseSlug = business.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    let slug = baseSlug;
    let counter = 1;
    while (db.websites.some(w => w.slug === slug)) {
      slug = `${baseSlug}-${counter++}`;
    }

    const websiteId = db.websites.length > 0 ? Math.max(...db.websites.map(w => w.id)) + 1 : 1;
    const newWebsite = {
      id: websiteId,
      business_id: business.id,
      user_id: req.user.id,
      theme_slug: aiResult.theme?.recommended_slug || 'modern-business',
      title: business.name,
      slug,
      status: 'draft',
      navigation: aiResult.navigation || [],
      seo_metadata: aiResult.seo || {},
      published_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null
    };

    db.websites.push(newWebsite);

    // Create section records
    const createdSections = [];
    (aiResult.sections || []).forEach((sec, idx) => {
      const sectionRecord = {
        id: db.website_sections.length + 1,
        website_id: websiteId,
        section_id: sec.section_id || `section-${idx + 1}`,
        section_type: sec.section_type || 'hero',
        heading: sec.heading || '',
        subheading: sec.subheading || '',
        content: sec.content || '',
        cta: sec.cta || null,
        media: sec.media || { images: [] },
        items: sec.items || [],
        design_config: sec.design_config || {},
        source_citations: sec.source_citations || [],
        order_index: idx,
        is_visible: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      db.website_sections.push(sectionRecord);
      createdSections.push(sectionRecord);
    });

    // Create initial Version 1 snapshot
    db.website_versions.push({
      id: db.website_versions.length + 1,
      website_id: websiteId,
      version_number: 1,
      change_summary: 'Initial AI generation from verified business sources',
      snapshot_data: {
        website: newWebsite,
        sections: createdSections
      },
      created_by: req.user.id,
      created_at: new Date().toISOString()
    });

    // Record AI log
    db.ai_generation_logs.push({
      id: db.ai_generation_logs.length + 1,
      business_id: business.id,
      website_id: websiteId,
      prompt_type: 'full_website',
      prompt_sent: `Generate website for ${business.name}`,
      response_received: JSON.stringify(aiResult).slice(0, 500),
      status: 'success',
      error_message: null,
      tokens_used: 1250,
      created_at: new Date().toISOString()
    });

    business.status = 'ready';
    writeDb(db);

    return res.status(201).json({
      message: 'Website generated successfully.',
      website: newWebsite,
      sections: createdSections
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// ==========================================
// 6. WEBSITES & SECTIONS EDITING
// ==========================================

app.get('/api/websites', authMiddleware, (req, res) => {
  const db = readDb();
  const userWebsites = db.websites.filter(w => w.user_id === req.user.id && !w.deleted_at);
  return res.json(userWebsites);
});

app.get('/api/websites/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const website = db.websites.find(w => w.id === Number(req.params.id) && w.user_id === req.user.id && !w.deleted_at);
  if (!website) return res.status(404).json({ message: 'Website not found.' });

  const sections = db.website_sections
    .filter(s => s.website_id === website.id)
    .sort((a, b) => a.order_index - b.order_index);

  const business = db.businesses.find(b => b.id === website.business_id);
  const versions = db.website_versions.filter(v => v.website_id === website.id);
  const theme = db.website_themes.find(t => t.slug === website.theme_slug) || db.website_themes[0];

  return res.json({
    ...website,
    sections,
    business,
    versions,
    theme
  });
});

app.put('/api/websites/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const index = db.websites.findIndex(w => w.id === Number(req.params.id) && w.user_id === req.user.id);
  if (index === -1) return res.status(404).json({ message: 'Website not found.' });

  const current = db.websites[index];
  const updated = {
    ...current,
    ...req.body,
    id: current.id,
    user_id: current.user_id,
    updated_at: new Date().toISOString()
  };

  db.websites[index] = updated;
  writeDb(db);
  return res.json(updated);
});

app.put('/api/sections/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const section = db.website_sections.find(s => s.id === Number(req.params.id));
  if (!section) return res.status(404).json({ message: 'Section not found.' });

  const website = db.websites.find(w => w.id === section.website_id && w.user_id === req.user.id);
  if (!website) return res.status(403).json({ message: 'Unauthorized.' });

  Object.assign(section, req.body, { updated_at: new Date().toISOString() });
  writeDb(db);
  return res.json(section);
});

app.post('/api/sections/:id/regenerate', authMiddleware, async (req, res) => {
  try {
    const { directive } = req.body; // 'more professional', 'shorter', 'more engaging', 'improve SEO', etc.
    const db = readDb();
    const section = db.website_sections.find(s => s.id === Number(req.params.id));
    if (!section) return res.status(404).json({ message: 'Section not found.' });

    const website = db.websites.find(w => w.id === section.website_id && w.user_id === req.user.id);
    if (!website) return res.status(403).json({ message: 'Unauthorized.' });

    const business = db.businesses.find(b => b.id === website.business_id);

    const regeneratedData = await geminiService.regenerateSection(section, directive || 'more engaging', business);

    // Return the preview without immediately overwriting, giving the owner accept/reject control
    return res.json({
      message: 'Section regenerated preview ready.',
      preview: {
        ...section,
        heading: regeneratedData.heading || section.heading,
        subheading: regeneratedData.subheading || section.subheading,
        content: regeneratedData.content || section.content,
        cta: regeneratedData.cta || section.cta,
        items: regeneratedData.items || section.items
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.delete('/api/sections/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const index = db.website_sections.findIndex(s => s.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Section not found.' });

  const section = db.website_sections[index];
  const website = db.websites.find(w => w.id === section.website_id && w.user_id === req.user.id);
  if (!website) return res.status(403).json({ message: 'Unauthorized.' });

  db.website_sections.splice(index, 1);
  writeDb(db);
  return res.json({ message: 'Section removed.' });
});

app.post('/api/websites/:id/sections/reorder', authMiddleware, (req, res) => {
  const { ordered_ids } = req.body;
  if (!Array.isArray(ordered_ids)) return res.status(422).json({ message: 'ordered_ids array required.' });

  const db = readDb();
  const website = db.websites.find(w => w.id === Number(req.params.id) && w.user_id === req.user.id);
  if (!website) return res.status(404).json({ message: 'Website not found.' });

  ordered_ids.forEach((id, idx) => {
    const s = db.website_sections.find(sec => sec.id === Number(id) && sec.website_id === website.id);
    if (s) {
      s.order_index = idx;
    }
  });

  writeDb(db);
  return res.json({ message: 'Sections reordered successfully.' });
});

// ==========================================
// 7. VERSION HISTORY & RESTORATION
// ==========================================

app.get('/api/websites/:id/versions', authMiddleware, (req, res) => {
  const db = readDb();
  const website = db.websites.find(w => w.id === Number(req.params.id) && w.user_id === req.user.id);
  if (!website) return res.status(404).json({ message: 'Website not found.' });

  const versions = db.website_versions.filter(v => v.website_id === website.id);
  return res.json(versions);
});

app.post('/api/websites/:id/versions/:versionId/restore', authMiddleware, (req, res) => {
  const db = readDb();
  const website = db.websites.find(w => w.id === Number(req.params.id) && w.user_id === req.user.id);
  if (!website) return res.status(404).json({ message: 'Website not found.' });

  const version = db.website_versions.find(v => v.id === Number(req.params.versionId) && v.website_id === website.id);
  if (!version) return res.status(404).json({ message: 'Version not found.' });

  const snapshot = version.snapshot_data;
  if (!snapshot || !snapshot.sections) {
    return res.status(422).json({ message: 'Invalid snapshot data for restoration.' });
  }

  // Remove current sections and restore snapshot sections
  db.website_sections = db.website_sections.filter(s => s.website_id !== website.id);
  snapshot.sections.forEach(s => {
    db.website_sections.push({
      ...s,
      website_id: website.id,
      updated_at: new Date().toISOString()
    });
  });

  // Create a new version entry noting the restoration
  db.website_versions.push({
    id: db.website_versions.length + 1,
    website_id: website.id,
    version_number: db.website_versions.filter(v => v.website_id === website.id).length + 1,
    change_summary: `Restored back to Version ${version.version_number}`,
    snapshot_data: snapshot,
    created_by: req.user.id,
    created_at: new Date().toISOString()
  });

  writeDb(db);
  return res.json({ message: `Successfully restored to Version ${version.version_number}` });
});

// ==========================================
// 8. PUBLISHING & PUBLIC VIEW ENGINE
// ==========================================

app.post('/api/websites/:id/publish', authMiddleware, (req, res) => {
  const db = readDb();
  const website = db.websites.find(w => w.id === Number(req.params.id) && w.user_id === req.user.id);
  if (!website) return res.status(404).json({ message: 'Website not found.' });

  website.status = 'published';
  website.published_at = new Date().toISOString();

  const publicUrl = `http://localhost:5173/sites/${website.slug}`;

  db.publishing_logs.push({
    id: db.publishing_logs.length + 1,
    website_id: website.id,
    action: 'publish',
    public_url: publicUrl,
    performed_by: req.user.id,
    created_at: new Date().toISOString()
  });

  writeDb(db);
  return res.json({
    message: 'Website published successfully.',
    website,
    public_url: publicUrl
  });
});

app.post('/api/websites/:id/unpublish', authMiddleware, (req, res) => {
  const db = readDb();
  const website = db.websites.find(w => w.id === Number(req.params.id) && w.user_id === req.user.id);
  if (!website) return res.status(404).json({ message: 'Website not found.' });

  website.status = 'draft';
  website.published_at = null;

  writeDb(db);
  return res.json({ message: 'Website unpublished.', website });
});

// PUBLIC ENDPOINT FOR PUBLISHED WEBSITES (Accessible without authentication)
app.get('/api/public/sites/:slug', (req, res) => {
  const db = readDb();
  const website = db.websites.find(w => w.slug === req.params.slug && w.status === 'published' && !w.deleted_at);
  if (!website) {
    return res.status(404).json({ message: 'Website not found or not published.' });
  }

  const sections = db.website_sections
    .filter(s => s.website_id === website.id && s.is_visible)
    .sort((a, b) => a.order_index - b.order_index);

  const business = db.businesses.find(b => b.id === website.business_id);
  const theme = db.website_themes.find(t => t.slug === website.theme_slug) || db.website_themes[0];

  return res.json({
    website,
    sections,
    business,
    theme
  });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});

export default app;
