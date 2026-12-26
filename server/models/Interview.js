import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    skill: { type: String, required: true },
    answer: { type: String, default: '' },
    skipped: { type: Boolean, default: false },
    score: { type: Number, default: null },
    relevance: { type: Number, default: null },
    accuracy: { type: Number, default: null },
    clarity: { type: Number, default: null },
    depth: { type: Number, default: null },
    feedback: { type: String, default: '' },
    sampleAnswer: { type: String, default: '' },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: ['HR', 'Technical', 'Mixed'],
    required: true,
  },
  difficulty: {
    type: String,
    enum: ['Entry / Intern', 'Mid-Level', 'Senior'],
    required: true,
  },
  resumeText: {
    type: String,
    default: '',
  },
  jobText: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'evaluation_failed'],
    default: 'active',
  },
  questions: {
    type: [questionSchema],
    default: [],
  },
  totalScore: {
    type: Number,
    default: null,
  },
  rubric: {
    relevance: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    clarity: { type: Number, default: 0 },
    depth: { type: Number, default: 0 },
  },
  strengths: {
    type: [String],
    default: [],
  },
  improvements: {
    type: [String],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Interview', interviewSchema);
