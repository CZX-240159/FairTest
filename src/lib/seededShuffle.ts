/**
 * Deterministic PRNG and Seeded Shuffling for Anti-Collaboration
 * Uses Mulberry32 algorithm seeded by candidate's attempt_id string hash.
 * 
 * Guarantee:
 * 1. Two students with different attempt_ids get completely different question/option sequences.
 * 2. If a student refreshes their browser, the exact same sequence is re-generated without state desync.
 */

export function hashString(str: string): number {
  let hash = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    hash = Math.imul(hash ^ str.charCodeAt(i), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }
  return hash >>> 0;
}

export function mulberry32(seed: number): () => number {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically shuffles an array using Fisher-Yates with a seeded PRNG.
 */
export function seededShuffle<T>(array: T[], seedStr: string): T[] {
  const result = [...array];
  const seedNum = hashString(seedStr);
  const prng = mulberry32(seedNum);

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }

  return result;
}

/**
 * Deterministically samples N questions from a pool of M questions and shuffles them.
 */
export function sampleAndShuffle<T>(
  pool: T[],
  sampleSize: number | null | undefined,
  seedStr: string
): T[] {
  if (!sampleSize || sampleSize >= pool.length || sampleSize <= 0) {
    return seededShuffle(pool, seedStr);
  }

  // Shuffle the whole pool deterministically first, then take the first N items
  const shuffledPool = seededShuffle(pool, seedStr);
  return shuffledPool.slice(0, sampleSize);
}

/**
 * Generates deterministic option order for a question given student attempt seed.
 */
export function seededShuffleOptions<T extends { id: string }>(
  options: T[],
  questionId: string,
  attemptSeed: string
): T[] {
  // Combine questionId and attemptSeed so each question has a distinct option permutation
  const combinedSeed = `${attemptSeed}_q_${questionId}`;
  return seededShuffle(options, combinedSeed);
}
