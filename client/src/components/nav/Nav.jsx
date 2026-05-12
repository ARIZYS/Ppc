import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext'; 
import { 
  SERVICE_ROUTE, 
  BUILDS_ROUTE, 
  GOODS_ROUTE, 
  HOME_ROUTE, 
  ADMIN_BUILDS_ROUTE,
  ADMIN_CATEGORY_ROUTE,
  ADMIN_COMPONENT_ROUTE,
  ADMIN_GOODS_ROUTE,
  ADMIN_SERVICE_ROUTE,
  ADMIN_ORDER_ROUTE
} from '../../router/path';

const Nav = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate(HOME_ROUTE);
  };

  return (
    <nav className="nav">
      <div className="nav__content wrap">
        <ul className="nav-list">
          <li className="nav-list__item">
            <Link to={HOME_ROUTE} className="desc desc_md">Главная</Link>
          </li>
          <li className="nav-list__item">
            <Link to={SERVICE_ROUTE} className="desc desc_md">Услуги</Link>
          </li>
          <li className="nav-list__item">
            <Link to={BUILDS_ROUTE} className="desc desc_md">Сборки</Link>
          </li>
          <li className="nav-list__item">
            <Link to={GOODS_ROUTE} className="desc desc_md">Комплектующие</Link>
          </li>

          {admin && (
            <>
              {/* Выпадающий список Админ-панели */}
              <li 
                className="nav-list__item nav-dropdown"
                onMouseEnter={() => setDropdownOpen(true)}
                onMouseLeave={() => setDropdownOpen(false)}
              >
                <span className="desc desc_md" style={{ cursor: 'pointer', color: 'var(--primary)', fontWeight: 'bold' }}>
                  Админ-панель ▼
                </span>
                
                {dropdownOpen && (
                  <ul className="dropdown-menu">
                    <li><Link to={ADMIN_GOODS_ROUTE}>Товары</Link></li>
                    <li><Link to={ADMIN_BUILDS_ROUTE}>Сборки</Link></li>
                    <li><Link to={ADMIN_CATEGORY_ROUTE}>Категории</Link></li>
                    <li><Link to={ADMIN_COMPONENT_ROUTE}>Компоненты</Link></li>
                    <li><Link to={ADMIN_SERVICE_ROUTE}>Заявки</Link></li>
                    <li><Link to={ADMIN_ORDER_ROUTE}>Заказы</Link></li>
                  </ul>
                )}
              </li>

              <li className="nav-list__item">
                <button onClick={handleLogout} className="desc desc_md" 
                  style={{
                    background: 'none', 
                    border: 'none', 
                    color: '#ef4444', 
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  Выйти
                </button>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Nav;