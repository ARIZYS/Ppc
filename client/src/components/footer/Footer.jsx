import React from "react";
import { Link } from "react-router-dom";
import { HOME_ROUTE, GOODS_ROUTE, BUILDS_ROUTE, PERSONAL_ROUTE } from "../../router/path";

const Footer = () => {
  return (
    <footer className="footer">
      
        <div className="footer__content wrap">
          <div className="footer__brand">
            <img src="/img/logo.svg" alt="PartsPC" className="footer__logo" />
            <p className="footer__description">
              Профессиональные компьютерные комплектующие и сборка ПК в Ростове-на-Дону
            </p>
          </div>

          <div className="footer__section">
            <h3 className="footer__title">Страницы</h3>
            <ul className="footer__list">
              <li className="footer-list__item">
               <Link to={HOME_ROUTE} className="desc desc_md desc_bolt">
                 Главная
               </Link>
              </li>
              <li className="footer-list__item">
                <Link to={GOODS_ROUTE} className="desc desc_md desc_bolt">
                 Комплектующие
               </Link>
             </li>
              <li className="footer-list__item">
                <Link to={BUILDS_ROUTE} className="desc desc_md desc_bolt">
                  Сборки ПК
                </Link>
              </li>
              <li className="footer-list__item">
                <Link to={PERSONAL_ROUTE} className="desc desc_md desc_bolt">
                  Политика конфиденциальности
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer__section">
            <h3 className="footer__title">Контакты</h3>
            <ul className="footer__contacts">
              <li className="desc desc_md desc_bolt">Пн-Сб: 9:00 - 16:00</li>
              <li className="desc desc_md desc_bolt"><a href="tel:+79381700169">+7 (938) 170-01-69</a></li>
              <li className="desc desc_md desc_bolt"><a href="mailto:compshoprnd@yandex.ru">compshoprnd@yandex.ru</a></li>
              <li className="desc desc_md desc_bolt">г. Ростов-на-Дону, ул. Мечникова 150, 1 этаж</li>
            </ul>
          </div>

          <div className="footer__map-container">
            <h3 className="footer__title">Мы на карте</h3>
            <div className="footer__map">
              <iframe 
                src="https://yandex.ru/map-widget/v1/?ll=39.735698%2C47.225415&z=18&pt=39.735698%2C47.225415&l=map&ol=pm&pn=1"
                width="100%" 
                height="100%" 
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                title="Яндекс.Карты - Мечникова 150"
              />
            </div>
          </div>
        </div>
        <div className="footer__bottom wrap">
          <p>© 2026 PartsPC. Все права защищены.</p>
          <div className="footer__bottom-links">
            <Link to={PERSONAL_ROUTE} className="desc desc_md desc_bolt">
                  Политика конфиденциальности
            </Link>
          </div>
        </div>
    </footer>
  );
};

export default Footer;
