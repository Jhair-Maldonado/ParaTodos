export const primaryButton =
  'w-full sm:w-auto flex items-center justify-center gap-2 bg-primary text-onPrimary px-8 py-4 rounded-xl font-bold text-lg hover:bg-primaryHover transition-all shadow-premium';

export const secondaryButton =
  'w-full sm:w-auto flex items-center justify-center gap-2 text-textMuted hover:text-text font-bold px-6 py-4 rounded-xl border border-border hover:bg-surfaceHover transition-colors disabled:opacity-50';

export const optionCard = (selected) =>
  `flex gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-colors ${
    selected ? 'border-primary bg-primary/5' : 'border-border bg-background hover:border-primary/50'
  }`;
