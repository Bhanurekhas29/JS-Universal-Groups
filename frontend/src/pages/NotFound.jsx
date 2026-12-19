import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { NotFoundArt } from '../components/ui/Illustrations.jsx';
import './not-found.css';

// Shown for any web address that is not a page of the website.
export default function NotFound() {
  return (
    <main className="nf">
      <NotFoundArt />
      <h1 className="nf-title">Page not found</h1>
      <p className="nf-text">The page you are looking for doesn't exist or has moved.</p>
      <Link className="nf-btn" to="/"><Home size={18} aria-hidden="true" />Back to home</Link>
    </main>
  );
}
