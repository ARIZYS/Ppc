import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetchData from '../../hooks/useFetch';
import { $authHost } from '../../http/index';

const AdminComponents = () => {
  const navigate = useNavigate();
  

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  
  const [currentComp, setCurrentComp] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  
  const [formData, setFormData] = useState({ 
    name_component: '', 
    value_component: '' 
  });

  
  const { 
    data: components, 
    loading: compsLoading, 
    refetch: refetchComps 
  } = useFetchData('/server/components', { auth: true });

  
  const handleCreateNew = () => {
    setFormData({ name_component: '', value_component: '' });
    setIsEditing(false);
    setError('');
    setIsModalOpen(true);
  };

  
  const handleEdit = (comp) => {
    setCurrentComp(comp);
    setFormData({ 
      name_component: comp.name_specification || comp.name_component, 
      value_component: comp.value_component || '' 
    });
    setIsEditing(true);
    setError('');
    setIsModalOpen(true);
  };

  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isEditing) {
        await $authHost.put(`/server/components/${currentComp.id_component}`, formData);
      } else {
        
        await $authHost.post('/server/components', formData);
      }
      setIsModalOpen(false);
      refetchComps();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Ошибка при сохранении данных');
    } finally {
      setLoading(false);
    }
  };

 
  const confirmDelete = async () => {
    setLoading(true);
    try {
      await $authHost.delete(`/server/components/${currentComp.id_component}`);
      setIsDeleteModalOpen(false);
      refetchComps();
    } catch (err) {
      setError('Не удалось удалить компонент');
    } finally {
      setLoading(false);
    }
  };

  if (compsLoading) return <div className="admin">Загрузка данных...</div>;

  return (
    <div className="admin">
      {}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 className="admin__title">Библиотека компонентов</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleCreateNew} className="admin__button admin__button_primary">
            + Добавить компонент
          </button>
          <button onClick={() => navigate('/login')} className="admin__button admin__button_outline">
            Выход
          </button>
        </div>
      </header>

      {}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        {components && components.length > 0 ? (
          components.map((comp) => (
            <div key={comp.id_component} className="admin__card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span className="admin__text_muted" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {comp.name_component || comp.name_specification}
                </span>
                <h3 style={{ margin: '5px 0', fontSize: '16px', fontWeight: '600' }}>
                  {comp.value_component || 'Значение не указано'}
                </h3>
              </div>

              <div style={{ marginTop: '20px', display: 'flex', gap: '8px' }}>
                <button 
                  onClick={() => handleEdit(comp)} 
                  className="admin__button admin__button_outline" 
                  style={{ flex: 1, fontSize: '13px', padding: '8px' }}
                >
                  Изменить
                </button>
                <button 
                  onClick={() => { setCurrentComp(comp); setIsDeleteModalOpen(true); }} 
                  className="admin__button admin__button_outline" 
                  style={{ color: '#ef4444', borderColor: '#fee2e2' }}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="admin__text_muted">Компоненты еще не добавлены.</p>
        )}
      </div>

      {}
      {isModalOpen && (
        <div className="admin__overlay">
          <div className="admin__card" style={{ maxWidth: '450px', width: '90%', background: 'white', padding: '25px' }}>
            <h2 className="admin__title" style={{ marginBottom: '20px' }}>
              {isEditing ? 'Редактировать компонент' : 'Новый компонент'}
            </h2>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label className="admin__text_muted" style={{ display: 'block', marginBottom: '5px' }}>Тип компонента</label>
                <input 
                  className="admin__input"
                  placeholder="Например: Видеокарта"
                  value={formData.name_component} 
                  onChange={e => setFormData({ ...formData, name_component: e.target.value })} 
                  required 
                />
              </div>

              <div>
                <label className="admin__text_muted" style={{ display: 'block', marginBottom: '5px' }}>Модель / Описание</label>
                <input 
                  className="admin__input"
                  placeholder="Например: NVIDIA RTX 4070"
                  value={formData.value_component} 
                  onChange={e => setFormData({ ...formData, value_component: e.target.value })} 
                  required
                />
              </div>

              {error && <p style={{ color: '#ef4444', fontSize: '13px', margin: '0' }}>{error}</p>}

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button 
                  type="submit" 
                  className="admin__button admin__button_primary" 
                  style={{ flex: 1 }} 
                  disabled={loading}
                >
                  {loading ? 'Сохранение...' : 'Сохранить'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="admin__button admin__button_outline"
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Модальное окно: Подтверждение удаления */}
      {isDeleteModalOpen && (
        <div className="admin__overlay">
          <div className="admin__card" style={{ maxWidth: '400px', width: '90%', background: 'white', textAlign: 'center', padding: '30px' }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>⚠️</div>
            <h2 className="admin__title">Удалить компонент?</h2>
            <p className="admin__text_muted">
              Вы собираетесь удалить "<strong>{currentComp?.value_component}</strong>". 
              Это действие нельзя отменить.
            </p>
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '25px' }}>
              <button 
                onClick={confirmDelete} 
                className="admin__button admin__button_primary" 
                style={{ backgroundColor: '#ef4444', flex: 1 }}
                disabled={loading}
              >
                {loading ? 'Удаление...' : 'Да, удалить'}
              </button>
              <button 
                onClick={() => setIsDeleteModalOpen(false)} 
                className="admin__button admin__button_outline" 
                style={{ flex: 1 }}
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminComponents;