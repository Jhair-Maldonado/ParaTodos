import { useState } from 'react';
import { photoFor } from '../../data/productPhotos';
import { photoUrl, authorUrl } from '../../data/photoCandidates';

// Foto real de referencia (Unsplash). Solo acompaña al color principal de la prenda,
// que es el que aparece en la foto, y siempre aclara que el tono puede variar.
const ReferencePhoto = ({ product, colorName }) => {
  const [failed, setFailed] = useState(false);
  const photo = photoFor(product.id);
  if (!photo || failed) return null;
  const sameColor = colorName === product.colorText;

  return (
    <figure className="mt-6 rounded-2xl border-2 border-border bg-surface overflow-hidden">
      <img
        src={photoUrl(photo.id, 900)}
        alt={`Foto de referencia: ${photo.alt}`}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`w-full aspect-[4/3] object-cover ${sameColor ? '' : 'opacity-40'}`}
      />
      <figcaption className="p-4 text-sm text-textMuted space-y-1">
        <p className="text-base font-bold text-text">
          {sameColor
            ? `Foto real de referencia en ${product.colorText.toLowerCase()}`
            : `La foto real muestra el color ${product.colorText.toLowerCase()}, no el ${colorName?.toLowerCase()} que elegiste`}
        </p>
        <p>El tono de una foto cambia con la luz y la pantalla. El color exacto es el de la vista 3D y su nombre en la etiqueta.</p>
        <p>
          Foto de{' '}
          <a href={authorUrl(photo.username)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 text-primary font-semibold">{photo.author}</a>
          {' '}en{' '}
          <a href="https://unsplash.com/?utm_source=paratodos&utm_medium=referral" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 text-primary font-semibold">Unsplash</a>
        </p>
      </figcaption>
    </figure>
  );
};

export default ReferencePhoto;
