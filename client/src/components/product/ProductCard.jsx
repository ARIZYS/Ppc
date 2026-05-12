import React from 'react';
import { useNavigate } from 'react-router-dom';

const ProductCard = ({ type, data }) => {
  const navigate = useNavigate();
  const formatPrice = (price) => Number(price).toLocaleString() + '₽';

  const handleNavigate = () => {
   const prefix = (type === 'sale') ? 'p' : 'b';
  navigate(`/goods/${prefix}/${data.id}`);
  }

  const cardWrapper = (children, className) => (
    <div className={className} onClick={handleNavigate} style={{ cursor: 'pointer' }}>
      {children}
    </div>
  );

  if (type === 'goods') {
    return cardWrapper(
      <>
        <img src={data.image} alt={data.name} />
        <p className="desc x">{formatPrice(data.price)}</p>
        <h3 className="title title_lt">{data.name}</h3>
        <button className="button button_bg button_beige button_bolt">Заказать</button>
      </>,
      "goods__card"
    );
  }

  if (type === 'sale') {
    return cardWrapper(
      <>
        {data.status && (
          <div className="status status_word">
            <p className="desc desc_md desc_bolt desc_black">{data.status}</p>
          </div>
        )}
        {data.discount && (
          <div className="status status_persent">
            <p className="desc desc_md desc_bolt">{data.discount}%</p>
          </div>
        )}
        <img src={data.image} alt={data.name} />
        <h2 className="title title_lt">{data.name}</h2>
        <div className="sale-card__info">
          <div className="prices">
            <p className="desc desc_lg">{formatPrice(data.price)}</p>
            {data.oldPrice && (
              <p className="desc desc_bg desc_black desc_through">{formatPrice(data.oldPrice)}</p>
            )}
          </div>
          <button className="button button_bg button_beige button_bolt">Заказать</button>
        </div>
      </>,
      "sale_card"
    );
  }

  if (type === 'offer') {
    return cardWrapper(
      <>
        <div className="status status_word">
          <p className="desc desc_md desc_bolt desc_black">{data.status}</p>
        </div>
        <div className="status status_persent">
          <p className="desc desc_md desc_bolt">{data.discount}%</p>
        </div>
        <img src={data.image} alt="" />
        <div className="offer-card__info">
          <h3 className="title title_lt">{data.name}</h3>
          <div className="offer__prices">
            <p className="desc desc_lg">{formatPrice(data.price)}</p>
            <p className="desc desc_bg desc_black desc_through">{formatPrice(data.oldPrice)}</p>
          </div>
        </div>
      </>,
      "offer__card"
    );
  }

  if (type === 'shir') {
    return cardWrapper(
      <>
        <img src={data.image} alt={data.name} />
        <div className="shir-card__info">
          <h3 className="title title_lt">{data.name}</h3>
          <p className="desc desc_lg">{formatPrice(data.price)}</p>
          <div className="shir-characteristics">
            <ul className="shir-characteristics__list">
              {data.specs?.map((spec, index) => (
                <li key={index} className="shir-characteristics__item">
                  <p className="desc desc_sm">{spec.name_component}</p>
                  <p className="desc desc_sm">{spec.value_component}</p>
                </li>
              ))}
            </ul>
          </div>
          <button className="button button_bg button_beige button_bolt">Заказать</button>
        </div>
      </>,
      "shir__card"
    );
  }

  return null;
};

export default ProductCard;