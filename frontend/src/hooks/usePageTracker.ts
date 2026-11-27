import { useEffect } from 'react';
import { useNavigation } from '../context';

/**
 * usePageTracker: Lightweight route-change hook.
 * Blog view tracking is handled server-side on GET /api/blogs/:slug.
 */
export function usePageTracker() {
  const { currentPath } = useNavigation();

  useEffect(() => {
    // No-op: backend tracks blog views on GET /api/blogs/:slug
  }, [currentPath]);
}

export default usePageTracker;
