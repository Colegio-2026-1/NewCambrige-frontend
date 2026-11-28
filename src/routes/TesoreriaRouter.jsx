import { Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import TesoreriaMatricula from "../modules/tesoreria/TesoreriaMatricula";
import TesoreriaPension from "../modules/tesoreria/TesoreriaPension";
import TesoreriaPapeleria from "../modules/tesoreria/TesoreriaPapeleria";
import Tesoreria from "../modules/tesoreria/Tesoreria";

const TesoreriaRoutes = () => [
  <Route key="tesoreria" path="/tesoreria/" element={<ProtectedRoute allowedRoles={["tesoreria"]}><Tesoreria /></ProtectedRoute>} />,
  <Route key="tesoreria-matricula" path="/tesoreria/matricula" element={<ProtectedRoute allowedRoles={["tesoreria"]}><TesoreriaMatricula /></ProtectedRoute>} />,
  <Route key="tesoreria-papeleria" path="/tesoreria/papeleria" element={<ProtectedRoute allowedRoles={["tesoreria"]}><TesoreriaPapeleria /></ProtectedRoute>} />,
  <Route key="tesoreria-pension" path="/tesoreria/pension" element={<ProtectedRoute allowedRoles={["tesoreria"]}><TesoreriaPension /></ProtectedRoute>} />,
 ];
export default TesoreriaRoutes;
