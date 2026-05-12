

import {
    HOME_ROUTE, 
    BUILDS_ROUTE,
    CART_ROUTE,
    SERVICE_ROUTE,
    GOODS_ROUTE,
    ADMIN_BUILDS_ROUTE,
    ADMIN_GOODS_ROUTE,
    ADMIN_CATEGORY_ROUTE,
    ADMIN_ORDER_ROUTE,
    ADMIN_COMPONENT_ROUTE,
    ADMIN_SERVICE_ROUTE,
    LOGIN_ROUTE,
    GOODS_ID_ROUTE,
    PERSONAL_ROUTE
    ,
} from './path'
import Home from '../page/pageClient/Home'
import Builds from '../page/pageClient/Builds'
import Cart from '../page/pageClient/Cart'
import Service from '../page/pageClient/Service'
import Goods from '../page/pageClient/Goods'
import AdminBuilds from '../page/pageAdmin/AdminBuilds'
import AdminGoods from '../page/pageAdmin/AdminGoods'
import AdminCategory from '../page/pageAdmin/AdminCategory'
import AdminOrder from '../page/pageAdmin/AdminOrder'
import AdminService from '../page/pageAdmin/AdminService'
import Login from '../page/pageAdmin/Login'
import AdminComponents from '../page/pageAdmin/AdminComponents'
import Products from '../page/pageClient/Products'
import Personal from '../page/pageClient/Personal'



export const publicRoutes = [
    {
        path: HOME_ROUTE,
        Component: Home
    },
    {
        path: PERSONAL_ROUTE,
        Component: Personal
    },
    {
        path: BUILDS_ROUTE,
        Component: Builds
    },
    {
        path: CART_ROUTE,
        Component: Cart
    },
    {
        path: SERVICE_ROUTE,
        Component: Service
    },
    {
        path: GOODS_ROUTE,
        Component: Products
    },
    {
        path: GOODS_ID_ROUTE,
        Component: Goods
    },
    {
        path: LOGIN_ROUTE,
        Component: Login
    },
]

export const privateRoutes =[
    {
        path: ADMIN_BUILDS_ROUTE,
        Component: AdminBuilds
    },
    {
        path: ADMIN_GOODS_ROUTE,
        Component: AdminGoods
    },
    {
        path: ADMIN_CATEGORY_ROUTE,
        Component: AdminCategory
    },
    {
        path: ADMIN_COMPONENT_ROUTE,
        Component: AdminComponents
    },
    {
        path: ADMIN_ORDER_ROUTE,
        Component: AdminOrder
    },
    {
        path: ADMIN_SERVICE_ROUTE,
        Component: AdminService
    },

]