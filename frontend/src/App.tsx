import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import UsersPage from '@/pages/UsersPage';
import SistemasPage from '@/pages/SistemasPage';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

function App() {
    return (
        <ErrorBoundary>
            <Router>
                <Routes>
                    <Route path="/" element={<Navigate to="/usuarios" replace />} />
                    <Route path="/usuarios" element={<UsersPage />} />
                    <Route path="/sistemas" element={<SistemasPage />} />
                </Routes>
            </Router>
        </ErrorBoundary>
    )
}

export default App
