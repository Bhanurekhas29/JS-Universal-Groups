import { useEffect } from 'react';
import { useCharity } from '../context/CharityContext.jsx';
import Home from './Home.jsx';

// Opening /charitable-trust directly shows the home page with the popup on top.
export default function CharityRoute() {
  const { open } = useCharity();
  useEffect(() => { open(true); }, [open]);
  return <Home />;
}
