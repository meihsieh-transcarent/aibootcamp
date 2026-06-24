import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell/AppShell';
import Home from './pages/Home/Home';
import Coverage from './pages/Coverage/Coverage';
import Claims from './pages/Claims/Claims';
import FindCare from './pages/FindCare/FindCare';
import Account from './pages/Account/Account';
import Care from './pages/Care/Care';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppShell />}>
          <Route index element={<Home />} />
          <Route path="coverage" element={<Coverage />} />
          <Route path="claims" element={<Claims />} />
          <Route path="find-care" element={<FindCare />} />
          <Route path="account" element={<Account />} />
          <Route path="care" element={<Care />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
