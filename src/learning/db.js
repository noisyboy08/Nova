import { openStore } from '../storage/index.js';

export async function getReviewsDb() {
  return openStore('reviews/index', { reviews: [] });
}

export async function getPatternsDb() {
  return openStore('patterns/index', { authors: {} });
}

export async function getLeaderboardDb() {
  return openStore('leaderboard/index', { authors: {} });
}

export default { getReviewsDb, getPatternsDb, getLeaderboardDb };
