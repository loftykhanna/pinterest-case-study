import preset from '@pins/ui-components/tailwind.preset';

const config = {
  presets: [preset],
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './page-components/**/*.{js,ts,jsx,tsx,mdx}',
    './features/**/*.{js,ts,jsx,tsx,mdx}',
    './**/*.module.css',
    '../../packages/ui-components/src/**/*.{js,ts,jsx,tsx}',
    '../../packages/ui-components/src/**/*.module.css',
  ],
};

export default config;
