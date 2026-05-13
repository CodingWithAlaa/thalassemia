import type { Metadata } from 'next';

import { PredictView } from '../../sections/predict/view';

// ----------------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Thalassemia Detector',
  description:
    'An AI-powered web application for detecting thalassemia from blood test results, providing accurate and timely diagnoses to support better healthcare outcomes.',
};

export default function Page() {
  return <PredictView />;
}
