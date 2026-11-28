import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../api/AuthContext";
import EstudianteLogo from '../../assets/Rectoria/estudiante.svg';
import DocenteLogo from '../../assets/Rectoria/docente.svg';
import Header from "../../components/layout/header";
import ModuleLayout from "../../components/layout/ModuleLayout";
import Sidebar from "../../components/layout/Sidebar";
import { Icon } from '@mdi/react';
import {mdiHome,mdiSchool} from "@mdi/js";

const Rectoria = () => {
  const selectedMenu = "Rectoria";
  const { user, logout, roles, isAdmin, rolLabel, loadingRoles } = useAuth();
  const userName = user?.nombre || "Usuario";
  const rol = rolLabel;

  const navigate = useNavigate();
  //para las tarjetas del dashboard
  const cards = [
    { title: 'Estudiantes', icon: EstudianteLogo, path: "/rectoria/estudiantes", roles: ["admin", "rectoria"] },
    { title: 'Docentes', icon: DocenteLogo, path: "/rectoria/docentes", roles: ["admin", "rectoria"] },
  ];
  //para el sidebar
  const modulos = [
    { label: "Inicio", icon: <Icon path={mdiHome} />, path: "/home" },
    { label: "Rectoria", icon: <Icon path={mdiSchool} />, path: "/Rectoria" }

  ];

  const tieneAccesoModulo = isAdmin || roles.some((actividad) => actividad === "rectoria");
  const cardsVisibles = cards.filter(
    (card) =>
      card &&
      Array.isArray(card.roles) &&
      card.roles.length > 0 &&
      (isAdmin || roles.some((actividad) => card.roles.includes(actividad)))
  );

  return (
    <div className="dashboard-container">
      <Header title="SISTEMA DE PAZ Y SALVO - NEW CAMBRIDGE SCHOOL" />
      <ModuleLayout
        sidebar={
          <Sidebar
            menuItems={modulos.filter(modulo => {
              if (!modulo) return false;
              if (!modulo.roles || !Array.isArray(modulo.roles) || modulo.roles.length === 0) return true;
              return isAdmin || roles.some(rol => modulo.roles.includes(rol));
            })}
            user={{ nombre: userName, rol: rol }}
            logout={logout}
            selectedMenu={selectedMenu}
          />
        }
      >
        {loadingRoles ? (
          <div className="text-vinotinto font-serif text-xl italic animate-pulse">
            Verificando credenciales institucionales...
          </div>
        ) : !tieneAccesoModulo ? (
          <div className="text-gray-400 italic text-center">
            Tu usuario no tiene módulos asignados.
          </div>
        ) : (
          <div className="cards-grid">
            {cardsVisibles.map((card) => (
              <div className="dashboard-card" key={card.title} onClick={() => navigate(card?.path)}>
                <h2>{card.title}</h2>
                <div className="card-icon">
                  <img src={card.icon} alt={card.title} />
                </div>
              </div>
            ))}
          </div>
        )}
      </ModuleLayout>
    </div>
  );
};

export default Rectoria;
