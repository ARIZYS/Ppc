import { useLocation } from "react-router-dom"
import { GOODS_ROUTE } from "../../router/path"


const Banner = () => {
  const {pathname} = useLocation()

  return (
    <section className="banner">
      <img src={pathname == GOODS_ROUTE ? '/img/banner2.png' : '/img/banner1.png'} alt=""/>
    </section>
  )
}

export default Banner
