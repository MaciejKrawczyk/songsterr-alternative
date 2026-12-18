import { HashRouter, Route, Routes } from 'react-router-dom';
import { LibraryPage } from '../ui/LibraryPage';
import { TabPage } from '../ui/TabPage';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<LibraryPage />} />
        <Route path="/tab/:id" element={<TabPage />} />
      </Routes>
    </HashRouter>
  );
}
