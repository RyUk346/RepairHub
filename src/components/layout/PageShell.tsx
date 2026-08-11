import { Reveal } from '@/components/motion';

/** Standard wrapper for every non-homepage route. */
export default function PageShell({
  title,
  description,
  eyebrow,
  children,
  wide = false,
}: {
  title?: string;
  description?: string;
  eyebrow?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={`container-page py-10 sm:py-14 ${wide ? 'max-w-7xl' : ''}`}>
      {title && (
        <Reveal className="mb-8">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1 className={`h2 ${eyebrow ? 'mt-4' : ''}`}>{title}</h1>
          {description && <p className="lede mt-3 max-w-2xl">{description}</p>}
        </Reveal>
      )}
      {children}
    </div>
  );
}
