import express from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import Interview from '../models/Interview.js';
import { requireAuth } from '../middleware/auth.js';
import { interviewCreateLimiter } from '../middleware/rateLimit.js';
import { extractPdfText } from '../services/pdf.js';
import { sanitizeCandidateText } from '../services/sanitize.js';
import {
  AiServiceError,
  evaluateInterviewAnswers,
  generateInterviewQuestions,
} from '../services/openrouter.js';

const router = express.Router();

const MAX_PDF_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['HR', 'Technical', 'Mixed']);
const ALLOWED_DIFFICULTIES = new Set(['Entry / Intern', 'Mid-Level', 'Senior']);
const ALLOWED_COUNTS = new Set([5, 8]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_BYTES },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === 'application/pdf';
    const isPdfExt = file.originalname?.toLowerCase().endsWith('.pdf');
    if (isPdfMime || isPdfExt) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are supported (max 2 MB).'));
    }
  },
});

function handleUpload(req, res, next) {
  const contentType = req.headers['content-type'] || '';
  if (!contentType.includes('multipart/form-data')) {
    return next();
  }
  return upload.single('resume')(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'PDF file must be 2 MB or smaller.' });
    }
    return res.status(400).json({ error: err.message || 'Invalid file upload.' });
  });
}

function serializeInterview(doc) {
  return {
    id: doc._id.toString(),
    type: doc.type,
    difficulty: doc.difficulty,
    status: doc.status,
    hasResume: Boolean(doc.resumeText),
    hasJobText: Boolean(doc.jobText),
    questions: doc.questions,
    totalScore: doc.totalScore,
    rubric: doc.rubric,
    strengths: doc.strengths,
    improvements: doc.improvements,
    createdAt: doc.createdAt,
  };
}

router.use(requireAuth);

router.post('/', interviewCreateLimiter, handleUpload, async (req, res) => {
  try {
    const type = typeof req.body?.type === 'string' ? req.body.type.trim() : '';
    const difficulty = typeof req.body?.difficulty === 'string' ? req.body.difficulty.trim() : '';
    const questionCount = Number(req.body?.questionCount);
    const rawJobText = typeof req.body?.jobText === 'string' ? req.body.jobText : '';

    if (!ALLOWED_TYPES.has(type)) {
      return res.status(400).json({ error: 'Interview type must be HR, Technical, or Mixed.' });
    }
    if (!ALLOWED_DIFFICULTIES.has(difficulty)) {
      return res.status(400).json({ error: 'Invalid difficulty selected.' });
    }
    if (!ALLOWED_COUNTS.has(questionCount)) {
      return res.status(400).json({ error: 'Question count must be 5 or 8.' });
    }

    let rawResumeText = '';
    if (req.file) {
      rawResumeText = await extractPdfText(req.file.buffer);
      if (!rawResumeText && !rawJobText.trim()) {
        return res.status(400).json({
          error:
            'Could not extract selectable text from that PDF. Try a text-based PDF or paste a job description.',
        });
      }
    }

    const resumeText = sanitizeCandidateText(rawResumeText, req.user.name, 4000);
    const jobText = sanitizeCandidateText(rawJobText, req.user.name, 4000);

    if (!resumeText && !jobText) {
      return res.status(400).json({
        error: 'Please upload a PDF resume or paste a job description.',
      });
    }

    const generated = await generateInterviewQuestions({
      type,
      difficulty,
      count: questionCount,
      resumeText,
      jobText,
    });

    const interview = await Interview.create({
      userId: req.user.id,
      type,
      difficulty,
      resumeText,
      jobText,
      status: 'active',
      questions: generated.map((q) => ({
        text: q.text,
        skill: q.skill,
        answer: '',
        skipped: false,
      })),
    });

    return res.status(201).json({ interview: serializeInterview(interview) });
  } catch (err) {
    if (err instanceof AiServiceError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Create interview error:', err);
    return res.status(500).json({ error: 'Failed to create interview. Please try again.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      interviews: interviews.map((doc) => ({
        id: doc._id.toString(),
        type: doc.type,
        difficulty: doc.difficulty,
        status: doc.status,
        questionCount: doc.questions?.length || 0,
        answeredCount:
          doc.questions?.filter((q) => q.skipped || (q.answer && q.answer.trim().length > 0))
            .length || 0,
        totalScore: doc.totalScore,
        rubric: doc.rubric,
        questions: doc.questions,
        strengths: doc.strengths,
        improvements: doc.improvements,
        createdAt: doc.createdAt,
      })),
    });
  } catch (err) {
    console.error('List interviews error:', err);
    return res.status(500).json({ error: 'Failed to load interviews.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Interview not found.' });
    }

    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found.' });
    }

    return res.json({ interview: serializeInterview(interview) });
  } catch (err) {
    console.error('Get interview error:', err);
    return res.status(500).json({ error: 'Failed to load interview.' });
  }
});

router.patch('/:id/answers/:index', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Interview not found.' });
    }

    const index = Number(req.params.index);
    if (!Number.isInteger(index) || index < 0) {
      return res.status(400).json({ error: 'Invalid question index.' });
    }

    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found.' });
    }

    if (index >= interview.questions.length) {
      return res.status(400).json({ error: 'Question index out of range.' });
    }

    if (interview.status === 'completed') {
      return res.status(400).json({ error: 'Completed interviews cannot be modified.' });
    }

    const skipped = Boolean(req.body?.skipped);
    const rawAnswer = typeof req.body?.answer === 'string' ? req.body.answer : '';

    interview.questions[index].skipped = skipped;
    interview.questions[index].answer = skipped ? '' : rawAnswer.trim().slice(0, 8000);

    await interview.save();

    return res.json({ interview: serializeInterview(interview) });
  } catch (err) {
    console.error('Save answer error:', err);
    return res.status(500).json({ error: 'Failed to save answer.' });
  }
});

router.post('/:id/finish', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Interview not found.' });
    }

    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found.' });
    }

    if (interview.status === 'completed') {
      return res.json({ interview: serializeInterview(interview) });
    }

    const sanitizedQuestions = interview.questions.map((q) => ({
      text: q.text,
      skill: q.skill,
      skipped: Boolean(q.skipped || !q.answer || !q.answer.trim()),
      answer: sanitizeCandidateText(q.answer || '', req.user.name, 2000),
    }));

    try {
      const evalResult = await evaluateInterviewAnswers({
        type: interview.type,
        difficulty: interview.difficulty,
        questions: sanitizedQuestions,
      });

      let sumScore = 0;
      let sumRelevance = 0;
      let sumAccuracy = 0;
      let sumClarity = 0;
      let sumDepth = 0;

      interview.questions.forEach((q, idx) => {
        const aiItem = evalResult.answers[idx];
        const isSkipped = Boolean(q.skipped || !q.answer || !q.answer.trim());

        const relevance = isSkipped ? 0 : aiItem.relevance;
        const accuracy = isSkipped ? 0 : aiItem.accuracy;
        const clarity = isSkipped ? 0 : aiItem.clarity;
        const depth = isSkipped ? 0 : aiItem.depth;
        const score = relevance + accuracy + clarity + depth;

        q.skipped = isSkipped;
        q.relevance = relevance;
        q.accuracy = accuracy;
        q.clarity = clarity;
        q.depth = depth;
        q.score = score;
        q.feedback = isSkipped
          ? 'Question was skipped.'
          : aiItem.feedback || 'Answer recorded.';
        q.sampleAnswer = aiItem.sampleAnswer || '';

        sumScore += score;
        sumRelevance += relevance;
        sumAccuracy += accuracy;
        sumClarity += clarity;
        sumDepth += depth;
      });

      const count = Math.max(1, interview.questions.length);
      interview.totalScore = Math.round(sumScore / count);
      interview.rubric = {
        relevance: Math.round(sumRelevance / count),
        accuracy: Math.round(sumAccuracy / count),
        clarity: Math.round(sumClarity / count),
        depth: Math.round(sumDepth / count),
      };
      interview.strengths = evalResult.strengths;
      interview.improvements = evalResult.improvements;
      interview.status = 'completed';

      await interview.save();
      return res.json({ interview: serializeInterview(interview) });
    } catch (aiErr) {
      interview.status = 'evaluation_failed';
      await interview.save();

      if (aiErr instanceof AiServiceError) {
        return res.status(aiErr.status).json({
          error: aiErr.message,
          interview: serializeInterview(interview),
        });
      }
      return res.status(502).json({
        error: 'Evaluation failed. Your answers are saved.',
        interview: serializeInterview(interview),
      });
    }
  } catch (err) {
    console.error('Finish interview error:', err);
    return res.status(500).json({ error: 'Failed to evaluate interview.' });
  }
});

export default router;
