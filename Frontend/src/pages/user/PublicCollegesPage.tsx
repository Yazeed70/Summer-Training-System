import React from 'react';
import { userService } from '../../api/userService';
import { Directory } from './Directory';

export const PublicCollegesPage: React.FC = () => <Directory key="colleges" kind="colleges" load={userService.getAllColleges} />;
