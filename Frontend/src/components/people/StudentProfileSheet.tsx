import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StudentProfileResponseDto } from '../../types/dashboard';
import { semesterKey } from '../../lib/status';
import { formatDate, formatDateRange } from '../../lib/format';
import { Avatar, DetailList, Notice, Sheet, Skeleton, TrainingStatus } from '../ui';

export interface StudentRef {
  /** Empty when only the name is known. */
  id?: string;
  name: string;
}

interface StudentProfileSheetProps {
  /** The student to show. Closed while null. */
  student: StudentRef | null;
  onClose: () => void;
  load: (id: string) => Promise<StudentProfileResponseDto>;
  footer?: React.ReactNode;
}

/** Contact details, study details and the current training of one student. */
export const StudentProfileSheet: React.FC<StudentProfileSheetProps> = ({ student, onClose, load, footer }) => {
  const { t } = useTranslation();
  const [profile, setProfile] = useState<StudentProfileResponseDto | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const loadRef = useRef(load);
  loadRef.current = load;
  const id = student?.id;

  useEffect(() => {
    setProfile(null);
    if (!student) return;
    if (!id) {
      setState('failed');
      return;
    }
    let current = true;
    setState('loading');
    loadRef
      .current(id)
      .then((data) => {
        if (!current) return;
        setProfile(data);
        setState('ready');
      })
      .catch((err) => {
        console.error('Failed to load student profile:', err);
        if (current) setState('failed');
      });
    return () => {
      current = false;
    };
  }, [student, id]);

  const notGiven = t('common.notGiven');
  const training = profile?.activeTraining;
  const semester = semesterKey(training?.semester);

  return (
    <Sheet
      isOpen={student !== null}
      onClose={onClose}
      mark={<Avatar size="lg" name={profile?.name || student?.name} line="student" />}
      title={<bdi>{profile?.name || student?.name}</bdi>}
      subtitle={profile?.username ? <bdi>@{profile.username}</bdi> : undefined}
      footer={footer}
    >
      {state === 'loading' ? (
        <div className="space-y-4 pt-2" aria-busy="true">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-5 w-3/5" />
        </div>
      ) : state === 'failed' || !profile ? (
        <Notice className="mt-2">{t('people.profileUnavailable')}</Notice>
      ) : (
        <div className="space-y-8 pt-2">
          <DetailList
            items={[
              { label: t('people.universityId'), value: <bdi>{profile.universityIdNumber || notGiven}</bdi> },
              { label: t('people.major'), value: <bdi>{profile.major || notGiven}</bdi> },
              Boolean(profile.gpa || profile.gpa === 0) && { label: t('people.gpa'), value: Number(profile.gpa).toFixed(2) },
              { label: t('people.college'), value: <bdi>{profile.collegeName || notGiven}</bdi>, wide: true },
              {
                label: t('people.email'),
                value: profile.email ? (
                  <a href={`mailto:${profile.email}`} className="break-all underline decoration-field underline-offset-4 hover:decoration-ink">
                    <bdi>{profile.email}</bdi>
                  </a>
                ) : (
                  notGiven
                ),
                wide: true,
              },
              {
                label: t('people.phone'),
                value: profile.phoneNumber ? (
                  <a href={`tel:${profile.phoneNumber}`} className="underline decoration-field underline-offset-4 hover:decoration-ink">
                    <bdi dir="ltr">{profile.phoneNumber}</bdi>
                  </a>
                ) : (
                  notGiven
                ),
              },
            ]}
          />
          <section>
            <h3 className="mb-3 font-display text-lg font-semibold">{t('people.training')}</h3>
            {training ? (
              <div className="rounded-xl bg-haze p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <bdi className="font-medium">{training.companyName}</bdi>
                  <TrainingStatus status={training.trainingStatus} />
                </div>
                <DetailList
                  items={[
                    Boolean(training.startDate) && {
                      label: t('people.dates'),
                      value: training.endDate ? formatDateRange(training.startDate, training.endDate) : formatDate(training.startDate),
                      wide: true,
                    },
                    Boolean(semester) && { label: t('people.semester'), value: t(`semesters.${semester}`) },
                    Boolean(training.academicYear) && { label: t('people.year'), value: <bdi dir="ltr">{training.academicYear}</bdi> },
                    Boolean(training.currentWeek && training.durationInWeeks) && {
                      label: t('people.week'),
                      value: t('people.weekOf', {
                        week: Math.min(training.currentWeek ?? 0, training.durationInWeeks ?? 0),
                        weeks: training.durationInWeeks,
                      }),
                    },
                  ]}
                />
              </div>
            ) : (
              <p className="text-ink-soft">{t('people.noTraining')}</p>
            )}
          </section>
        </div>
      )}
    </Sheet>
  );
};
