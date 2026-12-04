const StepHeader = ({ icon: Icon, title }) => (
  <header className="mb-6 border-b border-border pb-4 flex items-center gap-3">
    <Icon className="w-8 h-8 text-primary" aria-hidden="true" />
    <h2 className="text-2xl font-extrabold text-text">{title}</h2>
  </header>
);

export default StepHeader;
