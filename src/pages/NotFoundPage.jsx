import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="container mx-auto px-4 py-24 text-center">
    <h1 className="text-4xl font-bold mb-4">Página no encontrada</h1>
    <p className="text-lg text-textMuted mb-8">La dirección no existe o cambió.</p>
    <Link to="/" className="inline-block bg-primary text-onPrimary px-8 py-4 rounded-xl font-bold">
      Volver al inicio
    </Link>
  </div>
);

export default NotFoundPage;
