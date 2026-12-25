import { enRoles } from '../types/enums';

/**
 * The API sends enums as names, older responses sent them as numbers.
 * Everything on screen goes through these helpers so both keep working.
 */
const key = (value: unknown) => String(value ?? '').trim().toLowerCase();

export type RequestState = 'pending' | 'approved' | 'rejected' | 'deleted';

export const requestState = (value: unknown): RequestState => {
  switch (key(value)) {
    case '2':
    case 'approved':
      return 'approved';
    case '3':
    case 'rejected':
      return 'rejected';
    case '4':
    case 'deleted':
    case 'canceled':
    case 'cancelled':
      return 'deleted';
    default:
      return 'pending';
  }
};

export type TrainingState = 'none' | 'notStarted' | 'active' | 'completed' | 'terminated' | 'failed';

export const trainingState = (value: unknown): TrainingState => {
  switch (key(value)) {
    case '1':
    case 'notstarted':
      return 'notStarted';
    case '2':
    case 'active':
      return 'active';
    case '3':
    case 'completed':
      return 'completed';
    case '4':
    case 'terminated':
      return 'terminated';
    case '5':
    case 'failed':
      return 'failed';
    default:
      return 'none';
  }
};

export type ReportState = 'draft' | 'company' | 'college' | 'completed' | 'rejected';

export const reportState = (value: unknown): ReportState => {
  switch (key(value)) {
    case '2':
    case 'pendingcompanyreview':
      return 'company';
    case '3':
    case 'pendingcollegereview':
      return 'college';
    case '4':
    case 'completed':
      return 'completed';
    case '6':
    case 'rejected':
      return 'rejected';
    default:
      return 'draft';
  }
};

export const GRADES = ['Poor', 'Fair', 'Good', 'VeryGood', 'Excellent'] as const;
export type Grade = (typeof GRADES)[number];

/** Grade name for a score that may arrive as "VeryGood", "4" or 4. */
export const gradeOf = (value: unknown): Grade | null => {
  const k = key(value);
  if (!k) return null;
  const byNumber = GRADES[Number(k) - 1];
  if (byNumber) return byNumber;
  return GRADES.find((g) => g.toLowerCase() === k) ?? null;
};

/** 1 to 5, or null when there is no score yet. */
export const gradeValue = (value: unknown): number | null => {
  const grade = gradeOf(value);
  return grade ? GRADES.indexOf(grade) + 1 : null;
};

export type SemesterKey = 'First' | 'Second' | 'Summer';

export const semesterKey = (value: unknown): SemesterKey | null => {
  switch (key(value)) {
    case '1':
    case 'first':
      return 'First';
    case '2':
    case 'second':
      return 'Second';
    case '3':
    case 'summer':
      return 'Summer';
    default:
      return null;
  }
};

export type RoleKey = 'student' | 'companyRep' | 'collegeRep' | 'superAdmin' | 'basicUser';

export const roleKey = (value: unknown): RoleKey => {
  switch (key(value).replace(/[\s_-]/g, '')) {
    case String(enRoles.Student):
    case 'student':
      return 'student';
    case String(enRoles.CompanyRep):
    case 'companyrep':
    case 'companyrepresentative':
      return 'companyRep';
    case String(enRoles.CollegeRep):
    case 'collegerep':
    case 'collegerepresentative':
      return 'collegeRep';
    case String(enRoles.SuperAdmin):
    case 'superadmin':
    case 'admin':
      return 'superAdmin';
    default:
      return 'basicUser';
  }
};

const parties = {
  student: 'student',
  collegeRep: 'college',
  companyRep: 'company',
  superAdmin: 'ink',
  basicUser: 'none',
} as const satisfies Record<RoleKey, string>;

/** Whose side a role is on, by the name of that party's line. */
export const partyOf = (role: unknown) => parties[roleKey(role)];
