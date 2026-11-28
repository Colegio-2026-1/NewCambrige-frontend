/**
 * dashboardService.js
 * Servicio del módulo Dashboard en New Cambridge School.
 * Consume los endpoints correspondientes de cada módulo del backend:
 * - Parametrización: /api/parametrizacion/anio-escolar (períodos académicos para todos los roles)
 * - Estudiantes: /api/estudiantes/periodo/{id}
 * - Paz y Salvo: /api/paz-salvo/estudiantes-rectoria
 * - Tesorería: /api/tesoreria/pagos-pendientes
 * - Secretaría: /api/secretaria/matriculas/pendientes y /api/secretaria/matriculas/periodo/{id}
 * - Banda: /api/banda/prestamos/activos y /api/banda/estadisticas
 * - Uniformes: /api/uniformes/prestamos/activos
 * - Salones: /api/salones/periodo/{id} y /api/salones/
 * - Usuarios: /api/usuarios/{id}/roles
 *
 * Importante: las funciones de datos NO convierten los 401/403 en arreglos
 * vacíos. Si el usuario no tiene acceso, el error se propaga para que la
 * página pueda distinguir "sin datos" de "sin permiso".
 */
import axiosClient from "../../api/axiosClient";

// ── HELPERS ─────────────────────────────────────────────────────────────────
export const esSinAcceso = (err) => {
  const status = err?.response?.status;
  return status === 401 || status === 403;
};

// ── ROLES DEL USUARIO ────────────────────────────────────────────────────────
export const getRolesUsuario = (idUsuario) =>
  axiosClient.get(`/api/usuarios/${idUsuario}/roles`);

// ── PERÍODOS ACADÉMICOS ──────────────────────────────────────────────────────
// Endpoint abierto a cualquier usuario autenticado. Ya no se hace fallback a
// /api/paz-salvo/periodos porque ese endpoint exige la actividad "rectoria".
export const getPeriodos = () =>
  axiosClient.get("/api/parametrizacion/anio-escolar");

// ── ESTUDIANTES DEL PERÍODO ──────────────────────────────────────────────────
// GET /api/estudiantes/periodo/{id_periodo}?skip=0&limit=500
// El backend limita "limit" a 500, así que para conteos reales se pagina.
const PAGE_SIZE = 500;
const MAX_ESTUDIANTES = 20000;

export const getEstudiantesPorPeriodo = (idPeriodo, params = {}) =>
  axiosClient.get(`/api/estudiantes/periodo/${idPeriodo}`, {
    params: { limit: PAGE_SIZE, ...params },
  });

export const getTodosLosEstudiantesPorPeriodo = async (idPeriodo) => {
  let skip = 0;
  const data = [];

  while (skip < MAX_ESTUDIANTES) {
    const res = await getEstudiantesPorPeriodo(idPeriodo, {
      skip,
      limit: PAGE_SIZE,
    });
    const page = res.data ?? [];
    data.push(...page);

    if (page.length < PAGE_SIZE) break;
    skip += PAGE_SIZE;
  }

  return { data };
};

// ── ESTADO DE PAZ Y SALVO ────────────────────────────────────────────────────
// Backend tiene GET /api/paz-salvo/estudiantes-rectoria?periodo_id={id}
// Cada estudiante tiene { id_estudiante, nombre, semaforo, todas_firmadas, firmas_completadas, total_firmas }
export const getPazSalvoEstado = (idPeriodo) =>
  axiosClient.get("/api/paz-salvo/estudiantes-rectoria", {
    params: idPeriodo ? { periodo_id: idPeriodo } : {},
  });

// Alias compatible para pendientes de paz y salvo.
// Si el endpoint responde 403/401, el error se propaga (no se devuelve vacío).
export const getPendientesPazSalvo = async (idPeriodo) => {
  const res = await getPazSalvoEstado(idPeriodo);
  const list = res.data ?? [];
  const pendientes = list.filter((e) => !e.todas_firmadas && e.semaforo !== "VERDE");

  return {
    ...res,
    data: pendientes,
    total: list.length,
    alDia: list.length - pendientes.length,
  };
};

// ── PAGOS PENDIENTES / TESORERÍA ─────────────────────────────────────────────
// GET /api/tesoreria/pagos-pendientes?periodo_id=X (roles: admin, tesoreria)
// Fallback a /api/secretaria/matriculas/pendientes (roles: admin, secretaria)
// solo si el backend niega el acceso al endpoint principal.
export const getPagosPendientes = async (idPeriodo) => {
  try {
    return await axiosClient.get("/api/tesoreria/pagos-pendientes", {
      params: idPeriodo ? { periodo_id: idPeriodo } : {},
    });
  } catch (err) {
    if (!esSinAcceso(err)) throw err;
    return axiosClient.get("/api/secretaria/matriculas/pendientes");
  }
};

// GET /api/secretaria/matriculas/periodo/{id_periodo}
export const getMatriculasPorPeriodo = (idPeriodo) =>
  axiosClient.get(`/api/secretaria/matriculas/periodo/${idPeriodo}`);

// ── BANDA — PRÉSTAMOS ACTIVOS Y ESTADÍSTICAS ────────────────────────────────
export const getPrestamosActivosBanda = () =>
  axiosClient.get("/api/banda/prestamos/activos");

export const getPrestamosBandaActivos = getPrestamosActivosBanda;

export const getEstadisticasBanda = () =>
  axiosClient.get("/api/banda/estadisticas");

// ── UNIFORMES — PRÉSTAMOS ACTIVOS ───────────────────────────────────────────
export const getPrestamosActivosUniformes = () =>
  axiosClient.get("/api/uniformes/prestamos/activos");

export const getPrestamosUniformesActivos = getPrestamosActivosUniformes;

// ── SALONES POR PERÍODO ──────────────────────────────────────────────────────
// GET /api/salones/periodo/{id_periodo} (abierto a usuarios autenticados)
export const getSalonesPorPeriodo = (idPeriodo) =>
  axiosClient.get(`/api/salones/periodo/${idPeriodo}`);

export const getSalones = () =>
  axiosClient.get("/api/salones/");
