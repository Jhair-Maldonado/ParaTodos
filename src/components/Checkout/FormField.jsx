import { AlertCircle } from 'lucide-react';

// Campo obligatorio con su etiqueta y mensaje de error asociados para lectores de pantalla.
const FormField = ({ id, label, type = 'text', value, error, onChange, className = '' }) => (
  <div className={className}>
    <label htmlFor={id} className="block text-text font-bold mb-2">
      {label} <span className="text-error" aria-label="Requerido">*</span>
    </label>
    <input
      id={id}
      name={id}
      type={type}
      value={value}
      onChange={onChange}
      className={`w-full bg-surface border p-4 rounded-xl transition-colors ${error ? 'border-error' : 'border-border hover:border-border/80'}`}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
    />
    {error && (
      <p id={`${id}-error`} className="text-error font-medium mt-2 flex items-center gap-1">
        <AlertCircle className="w-4 h-4" aria-hidden="true" /> {error}
      </p>
    )}
  </div>
);

export default FormField;
