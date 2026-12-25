import React from 'react';
import { reportsService } from '../../api/reportsService';
import { EvaluationsWorkspace } from '../../components/reports/EvaluationsWorkspace';

export const CollegeEvaluationsPage: React.FC = () => <EvaluationsWorkspace evaluator="college" load={reportsService.getCollegeStudentReports} />;
