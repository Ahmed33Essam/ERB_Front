import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { canSeePage } from '../lib/access';
import NotAllowed from '../pages/NotAllowed';

// The route guard: a page the role does not cover never mounts, so typing the address directly lands here
// instead of on a screen that would then fail its API calls.
export default function RequireAccess({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!canSeePage(user, pathname)) return <NotAllowed />;
  return children;
}
