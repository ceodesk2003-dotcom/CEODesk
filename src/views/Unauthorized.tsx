'use client';

import React from 'react';
import { Button } from '@mui/joy';
import { useNavigate } from '../utils/navigation';
import AuthLayout from '../components/auth/AuthLayout';
import { linearTokens as t, primaryButtonSx } from '../theme/linearTheme';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <AuthLayout
      title="You don’t have access to this."
      intro="Ask a workspace admin to change your role if you need it."
    >
      <Button
        onClick={() => navigate('/')}
        sx={{ ...primaryButtonSx, minHeight: 44, px: 2.5, fontSize: t.typography.fontSize.regular }}
      >
        Go to CEODesk
      </Button>
    </AuthLayout>
  );
};

export default Unauthorized;
