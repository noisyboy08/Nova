import useApi from './useApi.js';
export default function useReviews(limit = 100) {
  return useApi(`/api/reviews?limit=${limit}`);
}
