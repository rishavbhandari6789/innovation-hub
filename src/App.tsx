import { Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { bootstrapBackend } from './bootstrap';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Home from './pages/Home/Home';
import Innovation from './pages/Innovation/Innovation';
import InnovationDetail from './pages/InnovationDetail/InnovationDetail';
import './App.css';

function App() {
  useEffect(() => { void bootstrapBackend(); }, []);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="app">
      <Header />
      <div className="app-body">
        <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        <main className="main-content" >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/innovation" element={<Innovation />} />
            <Route path="/innovation/:id" element={<InnovationDetail />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
