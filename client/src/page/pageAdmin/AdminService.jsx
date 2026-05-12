import React, { useState, useEffect, useMemo } from 'react';
import useFetchData from '../../hooks/useFetch';
import { $authHost } from '../../http/index';

const AdminService = () => {
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  
  const [isEditing, setIsEditing] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  
  
  const [selectedService, setSelectedService] = useState(null);
  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  
  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    problem_description: '',
    id_type: '',
    id_status: 1 
  });

  
  const [warrantyFile, setWarrantyFile] = useState(null);
  const [deviceFile, setDeviceFile] = useState(null);
  const [previews, setPreviews] = useState({ warranty: null, device: null });

  
  const { data: services, refetch: refetchServices } = useFetchData('/server/service', { auth: true });
  const { data: serviceTypes } = useFetchData('/server/service/type', { auth: true });
  const { data: statuses } = useFetchData('/server/service/status', { auth: true });

  const API_URL = import.meta.env.VITE_APP_API_URL || 'http://localhost:3001';

  
  useEffect(() => {
    if (!warrantyFile) return;
    const url = URL.createObjectURL(warrantyFile);
    setPreviews(p => ({ ...p, warranty: url }));
    return () => URL.revokeObjectURL(url);
  }, [warrantyFile]);

  useEffect(() => {
    if (!deviceFile) return;
    const url = URL.createObjectURL(deviceFile);
    setPreviews(p => ({ ...p, device: url }));
    return () => URL.revokeObjectURL(url);
  }, [deviceFile]);

  
  const filteredServices = useMemo(() => {
    if (!services) return [];
    let result = [...services];
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(s => 
        s.customer_name.toLowerCase().includes(term) || s.phone.includes(term)
      );
    }
    if (filterStatus !== 'all') {
      result = result.filter(s => String(s.id_status) === String(filterStatus));
    }
    return result;
  }, [services, searchTerm, filterStatus]);

  
  const handleCreateNew = () => {
    setFormData({ customer_name: '', phone: '', problem_description: '', id_type: '', id_status: 1 });
    setWarrantyFile(null); setDeviceFile(null);
    setPreviews({ warranty: null, device: null });
    setIsEditing(false); setIsReadOnly(false);
    setError(''); setIsModalOpen(true);
  };

  
  const handleEdit = (service) => {
    setSelectedService(service);
    setFormData({
      customer_name: service.customer_name,
      phone: service.phone,
      problem_description: service.problem_description,
      id_type: service.id_type || '',
      id_status: service.id_status
    });
    setPreviews({
      warranty: service.warranty_photo ? API_URL + service.warranty_photo : null,
      device: service.device_photo ? API_URL + service.device_photo : null
    });
    setIsEditing(true); setIsReadOnly(false);
    setError(''); setIsModalOpen(true);
  };

  const handleView = (service) => {
    handleEdit(service);
    setIsReadOnly(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isReadOnly) return;
    
    setLoading(true);
    try {
      const fData = new FormData();
      Object.keys(formData).forEach(key => fData.append(key, formData[key]));
      if (warrantyFile) fData.append('warranty_photo', warrantyFile);
      if (deviceFile) fData.append('device_photo', deviceFile);

      if (isEditing) {
        await $authHost.put(`/server/service/${selectedService.id_service}`, fData);
      } else {
        await $authHost.post('/server/service', fData);
      }
      setIsModalOpen(false);
      refetchServices();
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка при сохранении');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    setLoading(true);
    try {
      await $authHost.delete(`/server/service/${serviceToDelete.id_service}`);
      setIsDeleteModalOpen(false);
      refetchServices();
    } catch (err) {
      alert('Ошибка удаления');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin">
      <header className="admin__header">
        <h1 className="admin__title">Сервисный центр</h1>
        <button onClick={handleCreateNew} className="admin__button admin__button_primary">
          + Создать заявку
        </button>
      </header>

      {}
      <div className="admin__header-actions" style={{ marginBottom: '25px', gap: '20px' }}>
        <input 
          className="admin__input" 
          placeholder="Поиск клиента..." 
          value={searchTerm} 
          onChange={e => setSearchTerm(e.target.value)} 
          style={{ flex: 2 }}
        />
        <select 
          className="admin__select" 
          value={filterStatus} 
          onChange={e => setFilterStatus(e.target.value)}
          style={{ flex: 1 }}
        >
          <option value="all">Все статусы</option>
          {statuses?.map(st => (
            <option key={st.id_status} value={st.id_status}>{st.name_status}</option>
          ))}
        </select>
      </div>

      {}
      <div className="admin__grid">
        {filteredServices.map(service => (
          <div key={service.id_service} className="admin__card">
            <div className="admin__header" style={{ marginBottom: '12px' }}>
              <span className="admin__badge">ID #{service.id_service}</span>
              <span className={`admin__badge admin__badge_${service.id_status}`}>
                {service.OrderStatus?.name_status || 'Статус не определен'}
              </span>
            </div>
            
            <div className="admin__title" style={{ fontSize: '1.15rem', marginBottom: '8px' }}>
              {service.customer_name}
            </div>
            
            <div className="admin__list">
              <div className="admin__text-muted"><strong>Тел:</strong> {service.phone}</div>
              <div className="admin__text-muted"><strong>Тип:</strong> {service.ServiceType?.name_type || '—'}</div>
            </div>
            
            <div className="admin__header-actions" style={{ marginTop: 'auto', paddingTop: '15px' }}>
              <button onClick={() => handleView(service)} className="admin__button admin__button_outline">🔍</button>
              <button onClick={() => handleEdit(service)} className="admin__button admin__button_outline" style={{ flex: 1 }}>Изменить</button>
              <button onClick={() => { setServiceToDelete(service); setIsDeleteModalOpen(true); }} className="admin__button admin__button_outline">🗑️</button>
            </div>
          </div>
        ))}
      </div>

      {}
      {isModalOpen && (
        <div className="admin__overlay">
          <div className="admin__card admin__card_modal" style={{ maxWidth: '700px' }}>
            <h2 className="admin__title">
              {isReadOnly ? 'Просмотр заявки' : isEditing ? 'Редактирование' : 'Новая заявка'}
            </h2>
            
            <form onSubmit={handleSubmit} className="admin__list" style={{ marginTop: '20px', gap: '20px' }}>
              <div className="admin__form-row">
                <div className="admin__upload-item">
                  <label className="admin__label">ФИО Клиента</label>
                  <input 
                    className="admin__input" 
                    value={formData.customer_name} 
                    onChange={e => setFormData({...formData, customer_name: e.target.value})} 
                    disabled={isReadOnly}
                    required 
                  />
                </div>
                <div className="admin__upload-item">
                  <label className="admin__label">Телефон</label>
                  <input 
                    className="admin__input" 
                    value={formData.phone} 
                    onChange={e => setFormData({...formData, phone: e.target.value})} 
                    disabled={isReadOnly}
                    required 
                  />
                </div>
              </div>

              <div>
                <label className="admin__label">Описание проблемы</label>
                <textarea 
                  className="admin__textarea" 
                  rows="3" 
                  value={formData.problem_description} 
                  onChange={e => setFormData({...formData, problem_description: e.target.value})} 
                  disabled={isReadOnly}
                  required 
                />
              </div>

              <div className="admin__form-row">
                <div className="admin__upload-item">
                  <label className="admin__label">Тип услуги</label>
                  <select 
                    className="admin__select" 
                    value={formData.id_type} 
                    onChange={e => setFormData({...formData, id_type: e.target.value})}
                    disabled={isReadOnly}
                    required
                  >
                    <option value="">Выберите...</option>
                    {serviceTypes?.map(t => <option key={t.id_type} value={t.id_type}>{t.name_type}</option>)}
                  </select>
                </div>
                <div className="admin__upload-item">
                  <label className="admin__label">Текущий статус</label>
                  <select 
                    className="admin__select" 
                    value={formData.id_status} 
                    onChange={e => setFormData({...formData, id_status: e.target.value})}
                    disabled={isReadOnly}
                  >
                    {statuses?.map(st => <option key={st.id_status} value={st.id_status}>{st.name_status}</option>)}
                  </select>
                </div>
              </div>

              {}
              <div className="admin__upload-grid">
                {['warranty', 'device'].map((type) => (
                  <div key={type} className="admin__upload-item">
                    <span className="admin__label">{type === 'warranty' ? 'Гарантия' : 'Устройство'}</span>
                    {!isReadOnly && (
                      <label className="admin__file-label">
                        📁 Файл
                        <input 
                          type="file" 
                          hidden 
                          onChange={e => type === 'warranty' ? setWarrantyFile(e.target.files[0]) : setDeviceFile(e.target.files[0])} 
                        />
                      </label>
                    )}
                    {previews[type] && (
                      <div className="admin__preview-container" onClick={() => window.open(previews[type])}>
                        <img src={previews[type]} className="admin__preview-image" alt="preview" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {error && <div className="admin__error">{error}</div>}

              <div className="admin__header-actions" style={{ marginTop: '10px' }}>
                {!isReadOnly && (
                  <button type="submit" className="admin__button admin__button_primary" style={{ flex: 1 }} disabled={loading}>
                    {loading ? 'Сохранение...' : 'Сохранить'}
                  </button>
                )}
                <button type="button" onClick={() => setIsModalOpen(false)} className="admin__button admin__button_outline" style={{ flex: isReadOnly ? 1 : 0.5 }}>
                  {isReadOnly ? 'Закрыть' : 'Отмена'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {}
      {isDeleteModalOpen && (
        <div className="admin__overlay">
          <div className="admin__card admin__card_modal" style={{ textAlign: 'center', maxWidth: '400px' }}>
            <h2 className="admin__title">Удалить?</h2>
            <p className="admin__text-muted">Заявка #{serviceToDelete?.id_service} будет стерта безвозвратно.</p>
            <div className="admin__header-actions" style={{ marginTop: '20px' }}>
              <button onClick={confirmDelete} className="admin__button admin__button_danger" style={{ flex: 1 }} disabled={loading}>Удалить</button>
              <button onClick={() => setIsDeleteModalOpen(false)} className="admin__button admin__button_outline" style={{ flex: 1 }}>Отмена</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminService;