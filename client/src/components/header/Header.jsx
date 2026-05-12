import React from 'react'
import { Link } from 'react-router-dom'
import { CART_ROUTE } from '../../router/path'

const Header = () => {
  return (
   <header className="header">
        <div className="header__content wrap">
            <a href="" className="logo">
                <img src="/img/logo.svg" alt=""/>
            </a>
            <div className="header__info">
                <span>
                    <a className="button button_violet button_md header-info__phone" href="tel:+79381700169">+7 (938) 170-01-69</a>
                    <div className="header__status">
                        <div className="cercle cercle_green"></div>
                        <p className="desc desc_sm">Мы онлайн, звоните</p>
                    </div>
                </span>
                
            </div>
            <Link to={CART_ROUTE} className="header__cart">
                <img src="/img/cart.svg" alt=""/>
                <div className="cercle cercle_count">
                    <p className="desc desc_sm">0</p>
                </div>
            </Link>
        </div>
    </header>
  )
}

export default Header
