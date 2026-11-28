// src/router/ParametrizacionRouter.js
import { Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

import ParametrizacionPage from "../modules/parametrizacion/ParametrizacionPage";
import UsuariosPage from "../modules/parametrizacion/UsuariosPage";
import PruebasPage from "../modules/parametrizacion/TiposPruebaPage"; 
import ObjetosPage from "../modules/parametrizacion/ObjetosPage"; 
import AnioEscolarPage from "../modules/parametrizacion/AnioEscolarPage"; 
import LibrosPage from "../modules/parametrizacion/LibrosPage"; 
import AsignacionTitularesPage from "../modules/parametrizacion/AsignacionTitularesPage"; 
import InstrumentosPage from "../modules/parametrizacion/InstrumentosPage"; 




/**
 * Rutas del módulo de parametrización.
 * Todas están protegidas por <ProtectedRoute />.
 */
const ParametrizacionRouter = () => [
  <Route
    key="parametrizacion-inicio"
    path="/parametrizacion"
    element={<ProtectedRoute allowedRoles={["rectoria"]}><ParametrizacionPage /></ProtectedRoute>}
  />,
  <Route 
    key="parametrizacion-usuarios" 
    path="/parametrizacion/usuarios" 
    element={<ProtectedRoute soloAdmin><UsuariosPage /></ProtectedRoute>} 
  />,   
  <Route 
    key="parametrizacion-objetos"   
    path="/parametrizacion/objetos" 
    element={<ProtectedRoute allowedRoles={["rectoria"]}><ObjetosPage /></ProtectedRoute>} 
  />,
  <Route 
    key="parametrizacion-pruebas" 
    path="/parametrizacion/pruebas" 
    element={<ProtectedRoute allowedRoles={["rectoria"]}><PruebasPage /></ProtectedRoute>} 
  />,   
  <Route 
    key="parametrizacion-anio-escolar" 
    path="/parametrizacion/anio-escolar" 
    element={<ProtectedRoute allowedRoles={["rectoria"]}><AnioEscolarPage /></ProtectedRoute>} 
  />,
    <Route 
    key="parametrizacion-libros" 
    path="/parametrizacion/libros" 
    element={<ProtectedRoute allowedRoles={["rectoria"]}><LibrosPage /></ProtectedRoute>} 
  />,   

     <Route 
    key="parametrizacion-titulares" 
    path="/parametrizacion/titulares" 
    element={<ProtectedRoute allowedRoles={["rectoria"]}><AsignacionTitularesPage /></ProtectedRoute>} 
  />,   

      <Route 
    key="parametrizacion-instrumentos" 
    path="/parametrizacion/instrumentos" 
    element={<ProtectedRoute allowedRoles={["rectoria"]}><InstrumentosPage /></ProtectedRoute>} 
  />,   

];

export default ParametrizacionRouter;
