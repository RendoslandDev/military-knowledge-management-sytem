import { prisma } from '../config/prisma';
import { NotFoundError, ForbiddenError, ConflictError } from '../utils';
import type { CreateAssessmentInput, SubmitAssessmentInput } from '../validators/schemas';

interface Question {
  id: string;
  text: string;
  type: 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER';
  options?: string[];
  answer: string | string[];
  marks: number;
}

interface AnswerInput {
  questionId: string;
  answer: string | string[];
}

// ─── Create assessment ────────────────────────────────────────────────────────

export async function createAssessment(input: CreateAssessmentInput) {
  const module = await prisma.courseModule.findUnique({ where: { id: input.moduleId } });
  if (!module) throw new NotFoundError('Course module', input.moduleId);

  return prisma.assessment.create({
    data: {
      moduleId:  input.moduleId,
      title:     input.title,
      type:      input.type,
      passMark:  input.passMark,
      timeLimit: input.timeLimit ?? null,
      questions: input.questions,
    },
    include: { module: { select: { title: true, courseId: true } } },
  });
}

// ─── Get assessment (without answers for trainees) ────────────────────────────

export async function getAssessment(id: string, role: string) {
  const assessment = await prisma.assessment.findUnique({
    where: { id },
    include: { module: { select: { title: true, courseId: true } } },
  });
  if (!assessment) throw new NotFoundError('Assessment', id);

  // Strip correct answers for trainees
  if (role === 'TRAINEE') {
    const questions = (assessment.questions as Question[]).map(q => {
      const { answer: _, ...safe } = q;
      return safe;
    });
    return { ...assessment, questions };
  }

  return assessment;
}

// ─── Submit assessment ────────────────────────────────────────────────────────

export async function submitAssessment(
  assessmentId: string,
  userId: string,
  input: SubmitAssessmentInput,
) {
  const assessment = await prisma.assessment.findUnique({ where: { id: assessmentId } });
  if (!assessment) throw new NotFoundError('Assessment', assessmentId);

  const existing = await prisma.assessmentSubmission.findUnique({
    where: { assessmentId_userId: { assessmentId, userId } },
  });
  if (existing) throw new ConflictError('Already submitted this assessment');

  // Auto-grade MCQ and TRUE_FALSE
  const questions = assessment.questions as Question[];
  let earned = 0;
  let possible = 0;

  for (const q of questions) {
    possible += q.marks;
    const userAnswer = (input.answers as AnswerInput[]).find(a => a.questionId === q.id);
    if (!userAnswer) continue;

    if (q.type === 'MCQ' || q.type === 'TRUE_FALSE') {
      const correct = Array.isArray(q.answer)
        ? q.answer.join(',').toLowerCase()
        : String(q.answer).toLowerCase();
      const given = Array.isArray(userAnswer.answer)
        ? userAnswer.answer.join(',').toLowerCase()
        : String(userAnswer.answer).toLowerCase();
      if (correct === given) earned += q.marks;
    }
    // SHORT_ANSWER requires manual grading — no auto-score
  }

  const score  = possible > 0 ? Math.round((earned / possible) * 100) : 0;
  const passed = score >= assessment.passMark;

  return prisma.assessmentSubmission.create({
    data: {
      assessmentId,
      userId,
      answers: input.answers,
      score,
      passed,
    },
    include: {
      assessment: { select: { title: true, passMark: true } },
      user:       { select: { name: true, serviceNumber: true } },
    },
  });
}

// ─── Grade submission ────────────────────────────────────────────────────────

export async function gradeSubmission(
  submissionId: string,
  graderId: string,
  score: number,
  feedback?: string,
) {
  const submission = await prisma.assessmentSubmission.findUnique({
    where: { id: submissionId },
    include: { assessment: true },
  });
  if (!submission) throw new NotFoundError('Submission', submissionId);

  const passed = score >= submission.assessment.passMark;

  await prisma.assessmentSubmission.update({
    where: { id: submissionId },
    data:  { score, passed },
  });

  const existing = await prisma.grade.findUnique({ where: { submissionId } });
  if (existing) {
    return prisma.grade.update({
      where: { submissionId },
      data:  { score, feedback: feedback ?? null, graderId },
    });
  }

  return prisma.grade.create({
    data: { submissionId, graderId, score, feedback: feedback ?? null },
    include: { submission: { include: { user: { select: { name: true } } } } },
  });
}

export async function getSubmissions(assessmentId: string) {
  return prisma.assessmentSubmission.findMany({
    where: { assessmentId },
    include: {
      user:  { select: { name: true, rank: true, serviceNumber: true } },
      grade: true,
    },
    orderBy: { submittedAt: 'desc' },
  });
}
