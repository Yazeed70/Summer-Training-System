import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';

export type Graders = 'college' | 'company' | 'both' | 'none';

interface NeedsGrades {
  requiresCollegeEvaluation: boolean;
  requiresCompanyEvaluation: boolean;
}

export const gradersOf = (template: NeedsGrades): Graders => {
  if (template.requiresCollegeEvaluation && template.requiresCompanyEvaluation) return 'both';
  if (template.requiresCollegeEvaluation) return 'college';
  return template.requiresCompanyEvaluation ? 'company' : 'none';
};

export const gradersToDto = (graders: Graders): NeedsGrades => ({
  requiresCollegeEvaluation: graders === 'college' || graders === 'both',
  requiresCompanyEvaluation: graders === 'company' || graders === 'both',
});

const stops: Record<Graders, string[]> = {
  none: ['text-student'],
  company: ['text-student', 'text-company'],
  college: ['text-student', 'text-college'],
  both: ['text-student', 'text-company', 'text-college'],
};

/** The way a report takes: from the student to whoever grades it. */
export const GradersRoute: React.FC<{ graders: Graders; className?: string }> = ({ graders, className }) => {
  const colors = stops[graders];
  const width = 16 + 24 * (colors.length - 1);
  return (
    <svg viewBox={`0 0 ${width} 16`} width={width} height={16} className={cn('shrink-0 rtl:-scale-x-100', className)} aria-hidden>
      {colors.slice(1).map((color, i) => (
        <path key={color} d={`M${8 + i * 24} 8h24`} fill="none" stroke="currentColor" strokeWidth="4" className={color} />
      ))}
      {colors.map((color, i) => (
        <circle key={color} cx={8 + i * 24} cy="8" r="5.5" stroke="currentColor" strokeWidth="4" className={cn(color, i === 0 ? 'fill-current' : 'fill-canvas')} />
      ))}
    </svg>
  );
};

export const GradersLabel: React.FC<{ graders: Graders }> = ({ graders }) => {
  const { t } = useTranslation();
  return (
    <span className="inline-grid gap-1 align-middle max-md:justify-items-end">
      {t(`templates.graders.${graders}`)}
      <GradersRoute graders={graders} />
    </span>
  );
};
