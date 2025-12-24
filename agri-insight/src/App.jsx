import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AIAssistant from './pages/AIAssistant';
import Records from './pages/Records';
import Reports from './pages/Reports';
import SmartRecords from './pages/SmartRecords';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/assistant" element={<AIAssistant />} />
        <Route path="/records" element={<Records />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/smart-records" element={<SmartRecords />} />
      </Routes>
    </Layout>
  );
}

export default App;
