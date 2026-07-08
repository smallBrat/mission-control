/**
 * AI route handlers (parameters/02_security.md — "Secure API Design": each
 * endpoint exposes only the minimum required functionality; validate before any
 * business logic; uniform response envelope). Each handler validates the body,
 * delegates to the Gemini service, and returns a consistent JSON shape.
 */
import { Router } from 'express';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import * as geminiService from '../services/geminiService';
import {
  ValidationError,
  validateChatRequest,
  validateNavigationRequest,
  validateRecommendRequest,
  validateSummaryRequest,
  validateTranslateRequest,
} from '../validation/validators';

const wrap =
  (handler: RequestHandler): RequestHandler =>
  (request, response, next) => {
    Promise.resolve()
      .then(() => handler(request, response, next))
      .catch(next);
  };

const chatHandler: RequestHandler = async (request, response) => {
  const validated = validateChatRequest(request.body);
  const result = await geminiService.chat(validated);
  response.json(result);
};

const summaryHandler: RequestHandler = async (request, response) => {
  const validated = validateSummaryRequest(request.body);
  const result = await geminiService.summarize(validated);
  response.json(result);
};

const navigationHandler: RequestHandler = async (request, response) => {
  const validated = validateNavigationRequest(request.body);
  const result = await geminiService.navigate(validated);
  response.json(result);
};

const translateHandler: RequestHandler = async (request, response) => {
  const validated = validateTranslateRequest(request.body);
  const result = await geminiService.translate(validated);
  response.json(result);
};

const recommendHandler: RequestHandler = async (request, response) => {
  const validated = validateRecommendRequest(request.body);
  const result = await geminiService.recommend(validated);
  response.json(result);
};

export const aiRouter = Router();

aiRouter.post('/chat', wrap(chatHandler));
aiRouter.post('/summary', wrap(summaryHandler));
aiRouter.post('/navigation', wrap(navigationHandler));
aiRouter.post('/translate', wrap(translateHandler));
aiRouter.post('/recommend', wrap(recommendHandler));

/** Map a thrown error to a safe HTTP response (parameters/02_security.md). */
export const handleRouteError: ErrorRequestHandler = (error, _request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }
  if (error instanceof ValidationError) {
    response.status(400).json({ error: error.message });
    return;
  }
  // Express body-parser marks malformed JSON with status 400 / a parse type.
  if (error.status === 400 || error.type === 'entity.parse.failed') {
    response.status(400).json({ error: 'Malformed request body.' });
    return;
  }
  // Never leak internal stack traces or architecture details.
  response.status(500).json({ error: 'An unexpected server error occurred.' });
};
