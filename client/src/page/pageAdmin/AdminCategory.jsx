import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetchData from '../../hooks/useFetch';
import { $authHost } from '../../http/index';

const AdminCategory = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [sortBy, setSortBy] = useState('name'); 
  
  const [formData, setFormData] = useState({ name_category: '' });

  const { data: categories, loading: categoriesLoading, error: categoriesError, refetch } = 
    useFetchData('/server/category', { auth: true });

  const sortedCategories = useMemo(() => {
    if (!categories) return [];
    const result = [...categories];
    if (sortBy === 'name') return result.sort((a, b) => a.name_category.localeCompare(b.name_category));
    if (sortBy === 'id') return result.sort((a, b) => b.id_category - a.id_category);
    return result;
  }, [categories, sortBy]);

  const handleCreateNew = () => {
    setFormData({ name_category: '' });
    setIsEditing(false);
    setError('');
    setIsModalOpen(true);
  };

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setFormData({ name_category: category.name_category });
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
        await $authHost.put(`/server/category/${selectedCategory.id_category}`, formData);
      } else {
        await $authHost.post('/server/category', formData);
      }
      setIsModalOpen(false);
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка при сохранении');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    setLoading(true);
    setDeleteError('');
    try {
      await $authHost.delete(`/server/category/${categoryToDelete.id_category}`);
      setIsDeleteModalOpen(false);
      refetch();
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Нельзя удалить категорию с товарами');
    } finally {
      setLoading(false);
    }
  };

  if (categoriesLoading) return <div className="admin">Загрузка...</div>;

  return (
    <div className="admin">
      <header className="admin__header">
        <h1 className="admin__title">Категории товаров</h1>
        
        <div className="admin__header-actions">
          <div className="admin__header-actions">
            <span className="admin__label">Сортировка:</span>
            <select 
              className="admin__select" 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="name">По названию</option>
              <option value="id">Сначала новые</option>
            </select>
          </div>
          
          <button onClick={handleCreateNew} className="admin__button admin__button_primary">+ Добавить</button>
          <button onClick={() => navigate('/login')} className="admin__button admin__button_outline">Выход</button>
        </div>
      </header>

      {categoriesError && <div className="admin__error">Ошибка: {categoriesError}</div>}

      <div className="admin__grid">
        {sortedCategories.map(category => (
          <div key={category.id_category} className="admin__card">
            <div>
              <div className="admin__text-muted">ID: {category.id_category}</div>
              <div className="admin__title">{category.name_category}</div>
            </div>
            
            <div className="admin__header-actions" style={{marginTop: 'auto', paddingTop: '15px'}}>
              <button 
                onClick={() => handleEdit(category)} 
                className="admin__button admin__button_outline"
                style={{flex: 1}}
              >
                Изменить
              </button>
              <button 
                onClick={() => { setCategoryToDelete(category); setIsDeleteModalOpen(true); }} 
                className="admin__button admin__button_outline"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="admin__overlay">
          <div className="admin__card admin__card_modal">
            <h2 className="admin__title">{isEditing ? 'Редактировать' : 'Новая категория'}</h2>
            <form onSubmit={handleSubmit}>
              <div style={{margin: '15px 0'}}>
                <label className="admin__label">Название категории</label>
                <input 
                  className="admin__input"
                  value={formData.name_category} 
                  onChange={e => setFormData({ ...formData, name_category: e.target.value })} 
                  required 
                />
              </div>
              
              {error && <div className="admin__error">{error}</div>}
              
              <div className="admin__header-actions">
                <button type="submit" className="admin__button admin__button_primary" disabled={loading}>
                  {loading ? 'Сохранение...' : 'Сохранить'}
                </button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="admin__button admin__button_outline">
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="admin__overlay">
          <div className="admin__card admin__card_modal" style={{textAlign: 'center'}}>
            <h2 className="admin__title">Удалить?</h2>
            <p className="admin__text-muted">Удалить категорию "{categoryToDelete?.name_category}"?</p>
            
            {deleteError && <div className="admin__error">{deleteError}</div>}
            
            <div className="admin__header-actions" style={{justifyContent: 'center', marginTop: '20px'}}>
              <button onClick={confirmDelete} className="admin__button admin__button_danger" disabled={loading}>
                Да, удалить
              </button>
              <button onClick={() => setIsDeleteModalOpen(false)} className="admin__button admin__button_outline">
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategory;