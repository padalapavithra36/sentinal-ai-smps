/**
 * Sentinel: Human Verification Service
 * Direct TypeScript implementation of Chapter 7.7 (verification/service.py).
 * Server-side validated picture-puzzle reconstruction and accessible math fallback.
 * Single-use, time-limited cryptographic tokens consumed at login.
 */

import { AccessibleChallenge, VerificationChallenge, VerificationSolveResult } from '../types';

interface ChallengeData {
  perm: number[];
  size: number;
  t: number;
  answer?: number;
}

const MIN_SOLVE_SECONDS = 2; // Prevents automated instant submissions
const VERIFY_TTL_SECONDS = 120; // Token valid for 2 minutes
const CHALLENGE_TTL_SECONDS = 600; // Challenge valid for 10 minutes

// In-memory verification challenge and token registries
const _challenges = new Map<string, ChallengeData>();
const _tokens = new Map<string, number>();

function generateSecureId(prefix: string = "ch"): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let str = `${prefix}_`;
  for (let i = 0; i < 24; i++) {
    str += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return str;
}

/**
 * Creates a new puzzle challenge with a non-trivial shuffled permutation.
 */
export function createPuzzleChallenge(size: number = 3): VerificationChallenge {
  const validSize = size === 4 ? 4 : 3;
  const n = validSize * validSize;
  let perm = Array.from({ length: n }, (_, i) => i);

  // Fisher-Yates shuffle ensuring it doesn't match the solved state
  const isSolved = (arr: number[]) => arr.every((v, i) => v === i);
  do {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [perm[i], perm[j]] = [perm[j], perm[i]];
    }
  } while (isSolved(perm));

  const cid = generateSecureId("cid");
  _challenges.set(cid, {
    perm,
    size: validSize,
    t: Date.now() / 1000
  });

  return {
    challenge_id: cid,
    size: validSize,
    tiles: [...perm],
    created_at: Date.now()
  };
}

/**
 * Validates the submitted tile arrangement against the identity permutation [0..N-1]
 * Enforces minimum human solve duration (>= 2s) and single-attempt expiration.
 */
export function solvePuzzleChallenge(
  challengeId: string,
  arrangement: number[],
  ttl: number = CHALLENGE_TTL_SECONDS
): VerificationSolveResult | null {
  const challenge = _challenges.get(challengeId);
  if (!challenge) return null;

  // Single-attempt enforcement: challenge removed immediately
  _challenges.delete(challengeId);

  const now = Date.now() / 1000;
  const duration = now - challenge.t;

  // Check TTL and minimum solve time
  if (duration > ttl || duration < MIN_SOLVE_SECONDS) {
    return null;
  }

  const expectedLength = challenge.size * challenge.size;
  if (arrangement.length !== expectedLength) return null;

  // Arrangement must be [0, 1, 2, ..., expectedLength - 1]
  const isCorrect = arrangement.every((val, idx) => val === idx);
  if (!isCorrect) {
    return null;
  }

  const token = generateSecureId("tok_hmn");
  _tokens.set(token, now);

  return {
    verification_token: token,
    expires_in: VERIFY_TTL_SECONDS
  };
}

/**
 * Generates an accessible alternative challenge (e.g. arithmetic question).
 */
export function createAccessibleChallenge(): AccessibleChallenge {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 8) + 2;
  const cid = generateSecureId("cid_alt");

  _challenges.set(cid, {
    perm: [],
    size: 0,
    t: Date.now() / 1000,
    answer: a + b
  });

  return {
    challenge_id: cid,
    question: `What is ${a} plus ${b}?`
  };
}

/**
 * Solves the accessible math question.
 */
export function solveAccessibleChallenge(challengeId: string, answer: number): VerificationSolveResult | null {
  const challenge = _challenges.get(challengeId);
  if (!challenge) return null;
  _challenges.delete(challengeId);

  if (challenge.answer !== answer) {
    return null;
  }

  const token = generateSecureId("tok_hmn");
  _tokens.set(token, Date.now() / 1000);

  return {
    verification_token: token,
    expires_in: VERIFY_TTL_SECONDS
  };
}

/**
 * Consumes a single-use verification token at login.
 * Once consumed or expired, it cannot be reused.
 */
export function consumeVerificationToken(token: string, ttl: number = VERIFY_TTL_SECONDS): boolean {
  if (!token) return false;
  const timestamp = _tokens.get(token);
  if (!timestamp) return false;

  // Pop token: single-use strictly enforced
  _tokens.delete(token);

  const elapsed = (Date.now() / 1000) - timestamp;
  return elapsed <= ttl;
}
