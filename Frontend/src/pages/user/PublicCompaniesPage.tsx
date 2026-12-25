import React from 'react';
import { userService } from '../../api/userService';
import { Directory } from './Directory';

export const PublicCompaniesPage: React.FC = () => <Directory key="companies" kind="companies" load={userService.getAllCompanies} />;
