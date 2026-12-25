import React from 'react';
import { reportsService } from '../../api/reportsService';
import { EvaluationsWorkspace } from '../../components/reports/EvaluationsWorkspace';

export const CompanyEvaluationsPage: React.FC = () => <EvaluationsWorkspace evaluator="company" load={reportsService.getCompanyReports} />;
