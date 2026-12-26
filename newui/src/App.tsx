import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import Index from '@/pages/Index';
import OpsLayout from '@/pages/ops/OpsLayout';
import OpsDashboard from '@/pages/ops/OpsDashboard';
import OpsProvidersList from '@/pages/ops/OpsProvidersList';
import OpsProviderPage from '@/pages/ops/OpsProviderPage';

const App = () => (
  <>
    <Toaster />
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/ops" element={<OpsLayout />}>
          <Route index element={<OpsDashboard />} />
          <Route path="providers" element={<OpsProvidersList />} />
          <Route path="providers/:id" element={<OpsProviderPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </>
);

export default App;