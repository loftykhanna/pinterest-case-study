import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './Routes';
import { Providers } from './Providers';

export function Bootstrap() {
  return (
    <Providers>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </Providers>
  );
}
