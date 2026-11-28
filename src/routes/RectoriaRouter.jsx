import { Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import RectoriaEstudiantes from "../modules/rectoria/RectoriaEstudiantes";
import RectoriaDocentes from "../modules/rectoria/RectoriaDocentes";
import Rectoria from "../modules/rectoria/Rectoria";



const RectoriaRoutes = () => [
  <Route key="rectoria" path="/rectoria/" element={<ProtectedRoute allowedRoles={["rectoria"]}><Rectoria/></ProtectedRoute>} />,
  <Route key="rectoria-estudiantes" path="/rectoria/estudiantes" element={<ProtectedRoute allowedRoles={["rectoria"]}><RectoriaEstudiantes/></ProtectedRoute>} />,
  <Route key="rectoria-docentes" path="/rectoria/docentes" element={<ProtectedRoute allowedRoles={["rectoria"]}><RectoriaDocentes/></ProtectedRoute>} />,
  

];
export default RectoriaRoutes;
