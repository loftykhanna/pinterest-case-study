import preset from '@pins/ui-components/tailwind.preset';

const config = {
  presets: [preset],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    './src/**/*.module.css',
    '../../packages/ui-components/src/**/*.{js,ts,jsx,tsx}',
    '../../packages/ui-components/src/**/*.module.css',
  ],
};

export default config;
