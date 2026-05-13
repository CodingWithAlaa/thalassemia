import { CONFIG } from 'src/global-config';

import { PredictView } from 'src/sections/predict/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Predict | ${CONFIG.appName}` };

export default function Page() {
  return <PredictView />;
}
