import { Navigate, Route, Routes } from "react-router-dom";
import { VerbsPage } from "./features/verbs/pages/VerbsPage";
import { AppLayout } from "./layouts/AppLayout";

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/verbs" replace />} />
        <Route path="/verbs" element={<VerbsPage />} />
        <Route path="/verbs/:infinitive" element={<VerbsPage />} />
      </Route>
    </Routes>
  );
}
