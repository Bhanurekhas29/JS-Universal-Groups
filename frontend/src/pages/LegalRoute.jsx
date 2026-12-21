import { useEffect } from 'react';
import { useLegal } from '../context/LegalContext.jsx';
import Home from './Home.jsx';

// Opening /privacy-policy (and the other legal addresses) directly shows the home page with the popup on top.
export default function LegalRoute({ slug }) {
  const { open } = useLegal();
  useEffect(() => { open(slug, true); }, [open, slug]);
  return <Home />;
}
