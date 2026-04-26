import useApi from './useApi.js';
export default function useLeaderboard() {
  return useApi('/api/leaderboard');
}
