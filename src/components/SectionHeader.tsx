interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <div className="mb-6 max-w-2xl">
      <p className="panel-title mb-3">{eyebrow}</p>
      <h2 className="text-3xl font-semibold text-white sm:text-[2.2rem]">{title}</h2>
      <p className="mt-3 text-sm text-slate-300 sm:text-base">{description}</p>
    </div>
  );
}

