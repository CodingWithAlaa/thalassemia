'use client';

import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { DashboardContent } from 'src/layouts/dashboard';

import { Form, Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

export type TestSchemaType = z.infer<typeof TestCreateSchema>;

export const TestCreateSchema = z.object({
  RBC: z.number(),
  hemoglobin: z.number().optional(),
  MCV: z.number().optional(),
  MCH: z.number().optional(),
  MCHC: z.number().optional(),
});

// RBC(10^12/L)
export function ChatView() {
  const defaultValues: TestSchemaType = {
    RBC: 0,
    hemoglobin: 0,
    MCV: 0,
    MCH: 0,
    MCHC: 0,
  };

  const methods = useForm({
    mode: 'onSubmit',
    resolver: zodResolver(TestCreateSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;
  const onSubmit = handleSubmit(async (data) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      console.info('DATA', data);
    } catch (error) {
      console.error(error);
    }
  });
  return (
    <DashboardContent>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 2,
        }}
      >
        <Card sx={{ p: 2 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h5">PATIENT DATA</Typography>
          </Box>
          <Form methods={methods} onSubmit={onSubmit}>
            <Box sx={{ display: 'grid', gap: 2 }}>
              <Field.Text name="RBC" label="RBC (10^12/L)" type="number" />
              <Field.Text name="hemoglobin" label="Hemoglobin (g/L)" type="number" />
              <Field.Text name="MCV" label="Mean Corpuscular Volume (fL)" type="number" />
              <Field.Text name="MCH" label="Mean Corpuscular Hemoglobin (pg)" type="number" />
              <Field.Text
                name="MCHC"
                label="Mean Corpuscular Hemoglobin Concentration (g/L)"
                type="number"
              />
            </Box>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              loading={isSubmitting}
              sx={{ mt: 3 }}
            >
              Predict
            </Button>
          </Form>
        </Card>
        <Card sx={{ p: 2 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h5">RESULT</Typography>
          </Box>
          <Typography variant="body1">No Data</Typography>
        </Card>
      </Box>
    </DashboardContent>
  );
}
