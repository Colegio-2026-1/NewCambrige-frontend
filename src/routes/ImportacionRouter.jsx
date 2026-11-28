import { Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import ImportacionPage from '../modules/importacion/ImportacionPage';
import ImportacionRobotPage from '../modules/importacion/ImportacionRobotPage';
import ImportacionMasivaPage from '../modules/importacion/ImportacionMasivaPage';
import ImportacionIndividualPage from '../modules/importacion/ImportacionIndividualPage';

const ImportacionRouter = () => [
  <Route key="importacion" path="/importacion" element={<ProtectedRoute soloAdmin><ImportacionPage /></ProtectedRoute>} />,
  <Route key="importacion-robot" path="/importacion/:tipo" element={<ProtectedRoute soloAdmin><ImportacionRobotPage /></ProtectedRoute>} />,
  <Route key="importacion-masiva" path="/importacion/masiva/:tipo" element={<ProtectedRoute soloAdmin><ImportacionMasivaPage /></ProtectedRoute>} />,
  <Route key="importacion-individual" path="/importacion/individual/:tipo" element={<ProtectedRoute soloAdmin><ImportacionIndividualPage /></ProtectedRoute>} />
];
export default ImportacionRouter;
