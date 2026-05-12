import React, { useState } from "react";
import useCart from "../../hooks/useCart";
import { $host } from "../../http";
import { PERSONAL_ROUTE } from "../../router/path";
import { Link } from "react-router-dom";

const Cart = () => {
  const { cart, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    customer_name: "",
    phone: "",
    address: "",
    email: "",
  });

  const staticUrl = import.meta.env.VITE_API_URL + "/static/";

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const orderData = {
      customer_name: formData.customer_name,
      phone: formData.phone,
      address: formData.address,
      email: formData.email,
      order: JSON.stringify(cart),
      total_amount: Number(cartTotal),
      id_status: 1,
    };

    try {
      const { data } = await $host.post("/server/orders", orderData);
      alert(data.message || "Заказ успешно создан!");
      clearCart();
      setIsModalOpen(false);
      setFormData({ customer_name: "", phone: "", address: "", email: "" });
    } catch (error) {
      console.error(error);
      const errorMessage = error.response?.data?.message || "Ошибка при создании заказа";
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <main className="wrap">
        <section className="cart">
          <h1 className="title title_md title_exbolt">Корзина пуста</h1>
        </section>
      </main>
    );
  }

  return (
    <main className="wrap">
      <section className="cart">
        <h1 className="title title_md title_exbolt">Корзина</h1>
        <div className="cart__cards">
          {cart.map((item) => (
            <div className="cart_card" key={item.id}>
              <button className="cart_card__remove" onClick={() => removeFromCart(item.id)}>
                ✕
              </button>

              <img src={item.image?.startsWith("http") ? item.image : staticUrl + item.image} alt={item.name} />

              <div className="cart-card__info">
                <h3 className="title title_sm title_exbolt">{item.name}</h3>

                <div className="cart__coutn-goods">
                  <p className="cart__count-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                    +
                  </p>
                  <p className="desc desc_bg desc_bolt">{item.quantity}</p>
                  <p className="cart__count-btn" onClick={() => (item.quantity > 1 ? updateQuantity(item.id, item.quantity - 1) : removeFromCart(item.id))}>
                    -
                  </p>
                </div>
                <p className="desc desc_bg desc_bolt">{Number(item.price * item.quantity).toLocaleString()} ₽</p>
              </div>
            </div>
          ))}
        </div>

        <div className="cart__registration">
          <span>
            <h2 className="title title_md title_exbolt">Стоимость</h2>
            <p className="desc desc_bg desc_bolt">{Number(cartTotal).toLocaleString()} ₽</p>
          </span>
          <button className="button button_bg button_beige button_bolt" onClick={() => setIsModalOpen(true)}>
            Оформить заказ
          </button>
        </div>
      </section>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
              ✕
            </button>

            <h2 className="title title_md title_exbolt modal-title">ОФОРМЛЕНИЕ ЗАКАЗА</h2>

            <div className="order-layout">
              <form className="order-form" onSubmit={handleOrderSubmit}>
                <div className="input-group">
                  <label className="title title_sm order-label">Имя</label>
                  <input type="text" name="customer_name" value={formData.customer_name} onChange={handleInputChange} required className="order-input" placeholder="Введите имя" />
                </div>
                <div className="input-group">
                  <label className="title title_sm order-label">Телефон</label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required className="order-input" placeholder="+7 (___) ___-__-__" />
                </div>
                <div className="input-group">
                  <label className="title title_sm order-label">Адрес доставки</label>
                  <input type="text" name="address" value={formData.address} onChange={handleInputChange} required className="order-input" placeholder="Укажите адрес" />
                </div>
                <p className="order-policy">Нажимая на кнопку "Оформить заказ", вы соглашаетесь <Link to={PERSONAL_ROUTE} className="order-policy-link">с политикой обработки персональных данных</Link></p>
                <button type="submit" disabled={loading} className="button button_bg button_bolt order-submit-btn">
                  {loading ? "ОТПРАВКА..." : "ОФОРМИТЬ ЗАКАЗ"}
                </button>
              </form>

              <div className="order-summary">
                <h3 className="title title_sm desc_black summary-title">Ваш заказ</h3>
                <div className="summary-list">
                  {cart.map((item) => (
                    <div key={item.id} className="summary-item">
                      <img src={item.image?.startsWith("http") ? item.image : staticUrl + item.image} alt="" className="summary-img" />
                      <div className="summary-info">
                        <p className="desc desc_black desc_sm desc_bolt summary-name">{item.name}</p>
                        <p className="desc desc_black desc_sm">{item.quantity} шт.</p>
                        <p className="desc desc_black desc_sm desc_bolt">{Number(item.price).toLocaleString()} ₽</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="summary-total">
                  <p className="desc desc_bg desc_black desc_bolt">Итого: {Number(cartTotal).toLocaleString()} ₽</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Cart;
