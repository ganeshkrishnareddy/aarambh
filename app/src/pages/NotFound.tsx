import { Link } from 'react-router';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-7xl font-extrabold text-sun">404</p>
      <h1 className="mt-2 text-3xl font-bold">This page does not exist</h1>
      <p className="mt-2 text-muted">The link may be old. Your family's benefits are one tap away.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/check" className="btn btn-primary">Check my family</Link>
        <Link to="/schemes" className="btn btn-ghost">All schemes</Link>
      </div>
    </div>
  );
}
