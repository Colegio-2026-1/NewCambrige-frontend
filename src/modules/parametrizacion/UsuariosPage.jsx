import { useState, useEffect, useMemo } from "react";
import "./UsuariosPage.css";

import Header from "../../components/layout/header";
import Sidebar from "../../components/layout/Sidebar";
import ModuleLayout from "../../components/layout/ModuleLayout";
import DataTable from "../../components/shared/DataTable";
import SearchBar from "../../components/shared/searchBar";
import ActionButtons from "../../components/shared/ActionButtons";
import ParamModal from "../../components/shared/ParamModal";
import Alert from "../../components/shared/Alert";
import { useAuth } from "../../api/AuthContext";
import {
  obtenerUsuariosRequest,
  obtenerActividadesRequest,
  crearUsuarioRequest,
  actualizarUsuarioRequest,
  asignarRolesRequest
} from "../../api/usuariosService";

import { Icon } from '@mdi/react';
import {
  mdiHome, mdiAccount, mdiCalendar, mdiTestTube,
  mdiGuitarElectric, mdiCube, mdiBook, mdiAccountGroup,
} from '@mdi/js';

// Etiquetas amigables para las actividades del backend.
const ETIQUETAS_ACTIVIDAD = {
  titular: "Titular",
  tesoreria: "Tesorería",
  secretaria: "Secretaría",
  banda: "Banda",
  salon: "Salón",
  uniformes: "Uniformes",
  rectoria: "Rectoría",
  importacion: "Importación",
  paz_y_salvo: "Paz y Salvo",
};

// Actividades que el backend valida actualmente en algún endpoint.
// `salon`, `importacion` y `paz_y_salvo` siguen existiendo en la tabla `rol`
// por compatibilidad, pero hoy no desbloquean ningún módulo (Importación es
// exclusivo de administradores), así que no se ofrecen para asignar.
const ACTIVIDADES_CON_ACCESO = [
  "titular",
  "tesoreria",
  "secretaria",
  "banda",
  "uniformes",
  "rectoria",
];

// Respaldo por si el endpoint de actividades falla.
const ACTIVIDADES_RESPALDO = ACTIVIDADES_CON_ACCESO;

const etiquetaActividad = (nombre) => ETIQUETAS_ACTIVIDAD[nombre] || nombre;

const UsuariosPage = () => {
  const { user, roles, loadingRoles, logout } = useAuth();

  const [usuarios, setUsuarios] = useState([]);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [filtros, setFiltros] = useState({ busqueda: "" });
  const [actividadesDisponibles, setActividadesDisponibles] = useState(ACTIVIDADES_RESPALDO);

  const [searchKey, setSearchKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("crear");
  const [formValues, setFormValues] = useState({});
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, type: "info", message: "" });

  const showAlert = (type, message) => setAlertConfig({ isOpen: true, type, message });
  const closeAlert = () => setAlertConfig(prev => ({ ...prev, isOpen: false }));

  const cargarUsuarios = async () => {
    try {
      const response = await obtenerUsuariosRequest();
      setUsuarios(response.data || []);
      setUsuarioSeleccionado(null);
    } catch {
      showAlert("error", "Error al cargar la lista de usuarios.");
    }
  };

  const cargarActividades = async () => {
    try {
      const response = await obtenerActividadesRequest();
      const nombres = (response.data || [])
        .map((actividad) => actividad?.nombre)
        .filter((nombre) => ACTIVIDADES_CON_ACCESO.includes(nombre));
      if (nombres.length > 0) setActividadesDisponibles(nombres);
    } catch {
      // Se mantiene el respaldo local.
    }
  };

  useEffect(() => {
    cargarUsuarios();
    cargarActividades();
  }, []);

  const abrirModalCrear = () => {
    setModalMode("crear");
    setFormValues({
      nombre: "",
      documento: "",
      password: "",
      tipo_usuario: "usuario",
      roles: [],
      estado: true,
    });
    setModalOpen(true);
  };

  const abrirModalEditar = () => {
    if (!usuarioSeleccionado) return;
    const actividadesLimpios = (usuarioSeleccionado.roles || [])
      .filter(r => r && typeof r === 'string');

    setModalMode("editar");
    setFormValues({
      nombre: usuarioSeleccionado.nombre,
      password: "",
      estado: usuarioSeleccionado.estado ?? true,
      tipo_usuario: usuarioSeleccionado.tipo_usuario || "usuario",
      roles: actividadesLimpios,
    });
    setModalOpen(true);
  };

  const handleModalChange = (key, value) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
  };

  const toggleActividad = (actividad) => {
    setFormValues(prev => {
      const actuales = prev.roles || [];
      const nuevas = actuales.includes(actividad)
        ? actuales.filter(r => r !== actividad)
        : [...actuales, actividad];
      return { ...prev, roles: nuevas };
    });
  };

  const guardarUsuario = async () => {
    try {
      const esAdmin = formValues.tipo_usuario === "admin";
      const actividadesParaBackend = esAdmin ? [] : (formValues.roles || []);

      if (modalMode === "crear") {
        if (!formValues.nombre || !formValues.documento || !formValues.password) {
          return showAlert("warning", "Llena usuario, documento y contraseña.");
        }
        await crearUsuarioRequest({
          nombre: formValues.nombre,
          documento: formValues.documento,
          password: formValues.password,
          tipo_usuario: formValues.tipo_usuario || "usuario",
          roles: actividadesParaBackend,
          estado: formValues.estado ?? true
        });
        showAlert("success", "Usuario creado correctamente.");
      } else {
        const payloadBasico = {
          nombre: formValues.nombre,
          estado: formValues.estado,
          tipo_usuario: formValues.tipo_usuario || "usuario",
        };
        if (formValues.password) payloadBasico.password = formValues.password;

        await actualizarUsuarioRequest(usuarioSeleccionado.id_usuario, payloadBasico);
        await asignarRolesRequest(usuarioSeleccionado.id_usuario, { roles: actividadesParaBackend });
        showAlert("success", "Usuario actualizado correctamente.");
      }

      setModalOpen(false);
      cargarUsuarios();
    } catch (error) {
      showAlert("error", error.response?.data?.detail || "Ocurrió un error al guardar.");
    }
  };

  const menuItems = [
    { label: "Inicio", icon: <Icon path={mdiHome} size="32px" />, path: "/home" },
    { label: "Usuarios", icon: <Icon path={mdiAccount} size="32px" />, path: "/parametrizacion/usuarios", soloAdmin: true },
    { label: "Año Escolar", icon: <Icon path={mdiCalendar} size="32px" />, path: "/parametrizacion/anio-escolar" },
    { label: "Pruebas", icon: <Icon path={mdiTestTube} size="32px" />, path: "/parametrizacion/pruebas" },
    { label: "Instrumentos", icon: <Icon path={mdiGuitarElectric} size="32px" />, path: "/parametrizacion/instrumentos" },
    { label: "Objetos", icon: <Icon path={mdiCube} size="32px" />, path: "/parametrizacion/objetos" },
    { label: "Libros", icon: <Icon path={mdiBook} size="32px" />, path: "/parametrizacion/libros" },
    { label: "Asignar Titular", icon: <Icon path={mdiAccountGroup} size="32px" />, path: "/parametrizacion/titulares" },
  ];

  const columnasTabla = [
    { key: "id_usuario", label: "Código",
      render: (val) => <span style={{ fontFamily: 'Roboto, sans-serif', fontWeight: 400 }}>{val}</span>
     },
    { key: "nombre", label: "Usuario" },
    { key: "documento", label: "Documento",
      render: (val) => <span style={{ fontFamily: 'Roboto, sans-serif', fontWeight: 400 }}>{val}</span>
    },
    {
      key: "tipo_usuario",
      label: "Tipo",
      render: (val) => (
        <span className={val === 'admin' ? 'badge--ok' : 'badge--no'}>
          {val === 'admin' ? 'Administrador' : 'Usuario'}
        </span>
      )
    },
    {
      key: "estado",
      label: "Estado",
      render: (val) => <span className={val ? 'badge--ok' : 'badge--no'}>{val ? 'Activo' : 'Inactivo'}</span>
    },
    { key: "rolesStr", label: "Actividades" }
  ];

  const filasProcesadas = useMemo(() => {
    const termino = (filtros.busqueda || "").toLowerCase();
    return usuarios
      .filter(u => u.nombre.toLowerCase().includes(termino) || u.id_usuario.toString().includes(termino))
      .map(u => ({
        ...u,
        tipo_usuario: u.tipo_usuario || "usuario",
        rolesStr: u.tipo_usuario === "admin"
          ? "Acceso total"
          : (u.roles || [])
              .filter(r => r && typeof r === 'string')
              .map(etiquetaActividad)
              .join(" - ")
      }));
  }, [usuarios, filtros]);

  const userName = user?.nombre || "Usuario";
  const rol = user?.tipo_usuario === "admin" ? "Administrador" : roles[0] || (loadingRoles ? "Cargando rol..." : "Sin rol");
  const esAdminFormulario = formValues.tipo_usuario === "admin";

  return (
    <div className="dashboard-container">
      <Header title="SISTEMA DE PAZ Y SALVO - NEW CAMBRIDGE SCHOOL" />
      <ModuleLayout
        sidebar={<Sidebar menuItems={menuItems} selectedMenu="Usuarios" user={{ nombre: userName, rol }} logout={logout} />}
      >
        <div className="usuarios-wrapper page-master-wrapper">
          
          <div className="module-toolbar-container">
            <SearchBar
              key={searchKey} 
              fields={[{ key: 'busqueda', label: 'Usuario:', type: 'text' }]}
              onSearch={(nuevosFiltros) => {
                setFiltros(nuevosFiltros);
                setSearchKey(prev => prev + 1); 
              }}
              cleanFilter={{ busqueda: "" }}
            />
          </div>

          <div className="main-area">
            <div className="table-layout-wrapper">
              
              <div className="table-main-section">
                <DataTable
                  columns={columnasTabla}
                  rows={filasProcesadas}
                  onRowClick={(fila) => setUsuarioSeleccionado(fila)}
                  emptyText="No se encontraron usuarios con esa búsqueda"
                  pageSize={10}
                />
              </div>

              <div className="side-actions">
                <ActionButtons
                  filaSeleccionada={usuarioSeleccionado}
                  botones={[
                    { label: "Crear Usuario", onClick: abrirModalCrear, siempreActivo: true, variante: "primary" },
                    { label: "Editar Usuario", onClick: abrirModalEditar, siempreActivo: false, variante: "secondary" }
                  ]}
                />
              </div>

            </div>
          </div>
        </div>

        <ParamModal
          title={modalMode === "crear" ? "CREAR USUARIO" : "EDITAR USUARIO"}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        >
          {/* MODO CREAR: Usuario y Documento */}
          {modalMode === "crear" && (
            <div style={{ display: "flex", gap: "16px", width: "100%" }}>
              <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <label className="modal-label" style={{ paddingTop: 0 }}>Usuario</label>
                <input
                  type="text" className="modal-input"
                  value={formValues.nombre || ""}
                  onChange={(e) => handleModalChange("nombre", e.target.value)}
                />
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <label className="modal-label" style={{ paddingTop: 0 }}>Documento</label>
                <input
                  type="text" className="modal-input"
                  value={formValues.documento || ""}
                  onChange={(e) => handleModalChange("documento", e.target.value)}
                />
              </div>
            </div>
          )}

          {/* MODO EDITAR: Solo Usuario */}
          {modalMode === "editar" && (
            <div style={{ display: "flex", gap: "16px", width: "100%" }}>
              <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <label className="modal-label" style={{ paddingTop: 0 }}>Usuario</label>
                <input
                  type="text" className="modal-input"
                  value={formValues.nombre || ""}
                  onChange={(e) => handleModalChange("nombre", e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Fila 2: Contraseña y Estado */}
          <div style={{ display: "flex", gap: "16px", width: "100%", marginTop: "16px", alignItems: "flex-end" }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <label className="modal-label" style={{ paddingTop: 0 }}>Contraseña</label>
              <input
                type="password" className="modal-input"
                placeholder={modalMode === "editar" ? "Dejar en blanco para no cambiar..." : ""}
                value={formValues.password || ""}
                onChange={(e) => handleModalChange("password", e.target.value)}
              />
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <label className="modal-label" style={{ paddingTop: 0 }}>Estado</label>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "6px", paddingBottom: "2px" }}>
                <label className="modal-label" style={{ padding: 0, margin: 0, minWidth: "65px" }}>
                  {formValues.estado ? "Activo" : "Inactivo"}
                </label>
                <label className="usuarios-toggle-switch" style={{ margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={formValues.estado ?? true}
                    onChange={(e) => handleModalChange("estado", e.target.checked)}
                  />
                  <span className="usuarios-slider"></span>
                </label>
              </div>
            </div>
          </div>

          {/* Tipo de usuario */}
          <div style={{ display: "flex", flexDirection: "column", width: "100%", marginTop: "16px" }}>
            <label className="modal-label" style={{ paddingTop: 0 }}>Tipo de usuario</label>
            <select
              className="modal-input"
              value={formValues.tipo_usuario || "usuario"}
              onChange={(e) => handleModalChange("tipo_usuario", e.target.value)}
            >
              <option value="usuario">Usuario</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          {/* Sección de Actividades */}
          <div className="usuarios-roles-section" style={{ marginTop: "35px" }}>
            <h4 className="usuarios-roles-title" style={{ marginBottom: "15px" }}>ACTIVIDADES</h4>
            {esAdminFormulario ? (
              <p className="usuarios-admin-note">
                Los administradores tienen acceso total al sistema y no necesitan actividades asignadas.
              </p>
            ) : (
              <div className="usuarios-roles-grid">
                {actividadesDisponibles.map(actividad => (
                  <button
                    key={actividad}
                    type="button"
                    className={`usuarios-rol-btn ${(formValues.roles || []).includes(actividad) ? "active" : ""}`}
                    onClick={(e) => { e.preventDefault(); toggleActividad(actividad); }}
                  >
                    {etiquetaActividad(actividad)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Botones de Acción */}
          <div className="modal-actions" style={{ marginTop: "35px" }}>
            <button className="modal-btn modal-btn--accept" onClick={guardarUsuario}>Aceptar</button>
            <button className="modal-btn modal-btn--cancel" onClick={() => setModalOpen(false)}>Cancelar</button>
          </div>
        </ParamModal>

        <Alert {...alertConfig} onClose={closeAlert} />
      </ModuleLayout>
    </div>
  );
};

export default UsuariosPage;
