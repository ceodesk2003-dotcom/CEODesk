'use client';
import React, { useState } from 'react';
import { Box, Button, Input, Typography, Modal, ModalDialog } from '@mui/joy';
import { linearTokens } from '../theme/linearTheme';

const DepartmentCreate = ({ onCreateDepartment }) => {
  const [open, setOpen] = useState(false);
  const [departmentName, setDepartmentName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (departmentName.trim()) {
      onCreateDepartment(departmentName);
      setDepartmentName('');
      setOpen(false);
    }
  };

  return (
    <>
      <Button
        startDecorator="+"
        onClick={() => setOpen(true)}
        sx={{
          bgcolor: linearTokens.colors.buttonPrimaryBg,
          color: linearTokens.colors.buttonPrimaryText,
          fontWeight: 600,
          '&:hover': {
            bgcolor: linearTokens.colors.buttonPrimaryHover,
          },
          width: '100%',
        }}
      >
        Create Team
      </Button>

      <Modal open={open} onClose={() => setOpen(false)}>
        <ModalDialog
          component="form"
          onSubmit={handleSubmit}
          sx={{
            p: 2.5,
            bgcolor: linearTokens.colors.elevated,
            borderRadius: linearTokens.radii.lg,
            width: 400,
            maxWidth: '92vw',
            border: `1px solid ${linearTokens.colors.borderMedium}`,
            boxShadow: linearTokens.shadows.commandMenu,
          }}
        >
          <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 1.5 }}>
            Create New Team
          </Typography>
          <Input
            autoFocus
            fullWidth
            placeholder="Team name"
            value={departmentName}
            onChange={(e) => setDepartmentName(e.target.value)}
            required
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
            <Button
              variant="plain"
              onClick={() => setOpen(false)}
              sx={{
                color: linearTokens.colors.textTertiary,
                '&:hover': {
                  bgcolor: linearTokens.colors.hover,
                  color: linearTokens.colors.textPrimary,
                },
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              sx={{
                bgcolor: linearTokens.colors.buttonPrimaryBg,
                color: linearTokens.colors.buttonPrimaryText,
                fontWeight: 600,
                '&:hover': {
                  bgcolor: linearTokens.colors.buttonPrimaryHover,
                },
              }}
            >
              Create
            </Button>
          </Box>
        </ModalDialog>
      </Modal>
    </>
  );
};

export default DepartmentCreate;
