import React from 'react';
import { reportsService } from '../../api/reportsService';
import { TemplatesWorkspace } from '../../components/templates/TemplatesWorkspace';

export const CollegeTemplatesPage: React.FC = () => <TemplatesWorkspace owner="college" load={reportsService.getCollegeTemplates} />;
