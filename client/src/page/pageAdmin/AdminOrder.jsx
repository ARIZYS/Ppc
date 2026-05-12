import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetchData from '../../hooks/useFetch';
import { $authHost } from '../../http/index';

const AdminOrder = () => {
  const navigate = useNavigate();
  const apiURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statuses, setStatuses] = useState([]);

  const [formData, setFormData] = useState({
    customer_name: '', phone: '', email: '', address: '',
    order: '[]', total_amount: '0', id_status: ''
  });

  
  const { data: orders, loading: ordersLoading, refetch: refetchOrders } = useFetchData('/server/orders', { auth: true });
  const { data: statusesData } = useFetchData('/server/orders/status', { auth: true });
  const { data: products } = useFetchData('/server/products', { auth: true });
  const { data: builds } = useFetchData('/server/pc_builds', { auth: true });

  useEffect(() => {
    if (statusesData) setStatuses(statusesData);
  }, [statusesData]);

  
  const allAvailableItems = [
    ...(products?.map(p => ({ 
      id: p.id_product, 
      name: p.name_product, 
      price: p.price, 
      image: p.images?.[0], 
      type: 'product' 
    })) || []),
    ...(builds?.map(b => ({ 
      id: b.id_build, 
      name: b.name_build, 
      price: b.total_price, 
      image: b.images?.[0], 
      type: 'build' 
    })) || [])
  ];

  const handleProductSelect = (index, selectedId) => {
    const item = allAvailableItems.find(i => String(i.id) === String(selectedId));
    if (!item) return;

    const currentOrder = JSON.parse(formData.order);
    currentOrder[index] = {
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: 1
    };
    
    updateOrderState(currentOrder);
  };

  const updateOrderState = (newOrderArray) => {
    const total = newOrderArray.reduce((acc, i) => acc + (parseFloat(i.price || 0) * parseInt(i.quantity || 0)), 0);
    setFormData({
      ...formData,
      order: JSON.stringify(newOrderArray),
      total_amount: total.toFixed(2)
    });
  };

  const addOrderItem = () => {
    const currentOrder = JSON.parse(formData.order);
    currentOrder.push({ id: '', name: '', price: 0, quantity: 1, image: '' });
    setFormData({ ...formData, order: JSON.stringify(currentOrder) });
  };

  const removeOrderItem = (index) => {
    const currentOrder = JSON.parse(formData.order);
    currentOrder.splice(index, 1);
    updateOrderState(currentOrder);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...formData, total_amount: parseFloat(formData.total_amount) };
      if (isEditing && selectedOrder) {
        await $authHost.put(`/server/orders/${selectedOrder.id_order}`, payload);
      } else {
        await $authHost.post('/server/orders', payload);
      }
      setIsModalOpen(false);
      refetchOrders();
    } catch (err) {
      setError('Ошибка при сохранении');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin">
      <header className="admin__header">
        <h1 className="admin__title">Заказы</h1>
        <button onClick={() => { setIsEditing(true); setIsModalOpen(true); }} className="admin__button admin__button_primary">+ Новый заказ</button>
      </header>

      <div className="admin__grid">
        {orders?.map(order => (
          <div key={order.id_order} className="admin__card">
             <div className="admin__section-header">
                <span className="admin__badge">#{order.id_order}</span>
                <span className="admin__badge admin__badge_progress">{order.OrderStatus?.name_status}</span>
             </div>
             <h3 className="admin__card-title">{order.customer_name}</h3>
             <div className="admin__price-tag">{parseFloat(order.total_amount).toLocaleString()} ₽</div>
             <div className="admin__card-actions">
                <button onClick={() => { setSelectedOrder(order); setFormData({...order, order: JSON.stringify(order.order)}); setIsEditing(false); setIsModalOpen(true); }} className="admin__button admin__button_outline admin__button_flex-1">👀</button>
                <button onClick={() => { setSelectedOrder(order); setFormData({...order, order: JSON.stringify(order.order)}); setIsEditing(true); setIsModalOpen(true); }} className="admin__button admin__button_outline admin__button_flex-1">✏️</button>
             </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="admin__overlay">
          <div className="admin__card admin__card_modal admin__card_scrollable" style={{maxWidth: '850px', width: '95%'}}>
            <div className="admin__section-header">
              <h2 className="admin__title">{isEditing ? "Редактирование" : "Просмотр"}</h2>
              <button onClick={() => setIsModalOpen(false)} className="admin__button admin__button_outline admin__button_square">×</button>
            </div>

            <form onSubmit={handleSubmit} className="admin__form">
              <div className="admin__form-row">
                <div className="admin__upload-item">
                  <label className="admin__label">Клиент</label>
                  <input disabled={!isEditing} className="admin__input" value={formData.customer_name} onChange={e => setFormData({...formData, customer_name: e.target.value})} />
                </div>
                <div className="admin__upload-item">
                  <label className="admin__label">Статус</label>
                  <select disabled={!isEditing} className="admin__select" value={formData.id_status} onChange={e => setFormData({...formData, id_status: e.target.value})}>
                    {statuses.map(s => <option key={s.id_status} value={s.id_status}>{s.name_status}</option>)}
                  </select>
                </div>
              </div>

              <div className="admin__section-box">
                <div className="admin__section-header">
                  <h3 className="admin__section-title">Состав заказа</h3>
                  {isEditing && <button type="button" onClick={addOrderItem} className="admin__button admin__button_primary admin__button_small" style={{background: '#4f46e5'}}>+ Товар</button>}
                </div>

                <div className="admin__list" style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
                  {JSON.parse(formData.order || '[]').map((item, idx) => (
                    <div key={idx} className="admin__card admin__card_horizontal" style={{padding: '20px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)'}}>
                      
                      {}
                      <div className="admin__preview" style={{width: '140px', height: '140px', flexShrink: 0, borderRadius: '8px', border: '1px solid #f1f5f9'}}>
                        {item.image ? (
                          <img src={`${apiURL}/static/${item.image}`} className="admin__preview-image" alt="item" style={{objectFit: 'contain'}} />
                        ) : (
                          <div style={{color: '#94a3b8', fontSize: '12px'}}>Нет фото</div>
                        )}
                      </div>

                      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '12px', marginLeft: '10px'}}>
                        {isEditing ? (
                          <select 
                            className="admin__select" 
                            value={item.id} 
                            onChange={(e) => handleProductSelect(idx, e.target.value)}
                          >
                            <option value="">Выберите товар или сборку...</option>
                            <optgroup label="Комплектующие">
                              {products?.map(p => <option key={p.id_product} value={p.id_product}>{p.name_product}</option>)}
                            </optgroup>
                            <optgroup label="Готовые ПК">
                              {builds?.map(b => <option key={b.id_build} value={b.id_build}>{b.name_build}</option>)}
                            </optgroup>
                          </select>
                        ) : (
                          <div style={{fontWeight: '700', fontSize: '18px', color: '#1e293b'}}>{item.name}</div>
                        )}
                        <div className="admin__price-tag" style={{fontSize: '20px'}}>{parseFloat(item.price || 0).toLocaleString()} ₽</div>
                      </div>

                      <div style={{width: '90px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                        <label className="admin__label">Кол-во</label>
                        <input 
                          type="number" 
                          className="admin__input" 
                          disabled={!isEditing} 
                          value={item.quantity} 
                          onChange={(e) => {
                            const newOrder = JSON.parse(formData.order);
                            newOrder[idx].quantity = e.target.value;
                            updateOrderState(newOrder);
                          }}
                        />
                      </div>

                      {isEditing && (
                        <button type="button" onClick={() => removeOrderItem(idx)} className="admin__button admin__button_danger admin__button_square" style={{alignSelf: 'center', marginLeft: '10px'}}>×</button>
                      )}
                    </div>
                  ))}
                </div>

                <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'baseline', gap: '15px', marginTop: '25px', padding: '0 10px'}}>
                  <span style={{fontSize: '20px', fontWeight: 'bold', color: '#64748b'}}>Итого:</span>
                  <span className="admin__price-tag" style={{fontSize: '32px'}}>{parseFloat(formData.total_amount).toLocaleString()} ₽</span>
                </div>
              </div>

              {isEditing && (
                <button type="submit" className="admin__button admin__button_primary admin__button_full" style={{marginTop: '20px', padding: '15px', fontSize: '16px'}}>Сохранить заказ</button>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrder;