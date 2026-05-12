import React, { useState } from 'react';
import useFetchData from '../../hooks/useFetch';
import { $authHost } from '../../http/index';

const AdminGoods = () => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  const [formData, setFormData] = useState({
    name_product: '',
    description: '',
    price: '',
    discount_percent: 0,
    id_category: '',
    id_status: '',
    is_public: true,
  });

  const [specs, setSpecs] = useState([{ name: '', value: '' }]);
  const [existingImages, setExistingImages] = useState([]); 
  const [uploadedImages, setUploadedImages] = useState([]); 
  const [imagesToRemove, setImagesToRemove] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  
  const { data: products, loading: pLoading, refetch } = useFetchData('/server/products', { auth: true });
  const { data: categories } = useFetchData('/server/category', { auth: false });
  const { data: statuses } = useFetchData('/server/products/statuses', { auth: true });

  
  const addSpecRow = () => setSpecs([...specs, { name: '', value: '' }]);
  const removeSpecRow = (index) => setSpecs(specs.filter((_, i) => i !== index));
  const handleSpecChange = (index, field, value) => {
    const newList = [...specs];
    newList[index][field] = value;
    setSpecs(newList);
  };

 
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setUploadedImages([...uploadedImages, ...files]);
  };

  const removeNewFile = (index) => setUploadedImages(uploadedImages.filter((_, i) => i !== index));

  const markExistingImageForDeletion = (index) => {
    
    setImagesToRemove(prev => [...prev, index]);
    
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleCreateNew = () => {
    resetForm();
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setFormData({
      name_product: product.name_product,
      description: product.description || '',
      price: product.price,
      discount_percent: product.discount_percent || 0,
      id_category: product.id_category || '',
      id_status: product.id_status || '',
      is_public: product.is_public,
    });
    
    
    setSpecs(product.specifications?.length > 0 ? product.specifications : [{ name: '', value: '' }]);
    setExistingImages(product.images || []);
    setUploadedImages([]);
    setImagesToRemove([]);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ name_product: '', description: '', price: '', discount_percent: 0, id_category: '', id_status: '', is_public: true });
    setSpecs([{ name: '', value: '' }]);
    setExistingImages([]);
    setUploadedImages([]);
    setImagesToRemove([]);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = new FormData();
      data.append('name_product', formData.name_product);
      data.append('description', formData.description);
      data.append('price', formData.price || 0);
      data.append('discount_percent', formData.discount_percent || 0);
      data.append('id_category', formData.id_category);
      data.append('id_status', formData.id_status);
      data.append('is_public', formData.is_public);
      
      
      const specsToSave = specs.filter(s => s.name.trim());
      data.append('specifications', JSON.stringify(specsToSave));
      
      
      if (imagesToRemove.length > 0) {
        data.append('remove_images', JSON.stringify(imagesToRemove));
      }
      
      
      uploadedImages.forEach(file => data.append('images', file));

      if (selectedProduct) {
        await $authHost.put(`/server/products/${selectedProduct.id_product}`, data);
      } else {
        await $authHost.post('/server/products', data);
      }
      
      setIsModalOpen(false);
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка сервера');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await $authHost.delete(`/server/products/${productToDelete.id_product}`);
      setIsDeleteModalOpen(false);
      refetch();
    } catch (err) { alert('Ошибка при удалении'); }
  };

  if (pLoading) return <div className="admin">Загрузка...</div>;

  return (
    <div className="admin">
      <header className="admin__header">
        <h1 className="admin__title">Управление товарами</h1>
        <button onClick={handleCreateNew} className="admin__button admin__button_primary">+ Создать товар</button>
      </header>

      <div className="admin__grid">
        {products?.map(p => (
          <div key={p.id_product} className="admin__card">
            <div className="admin__image-wrapper">
              <img className="admin__image" src={p.images?.[0] ? `${API_URL}/static/${p.images[0]}` : '/placeholder.png'} alt="" />
              {p.discount_percent > 0 && <span className="admin__badge admin__badge_progress admin__badge_absolute">-{p.discount_percent}%</span>}
            </div>
            
            <h3 className="admin__card-title">{p.name_product}</h3>
            <div className="admin__price-tag">
              {p.discount_percent > 0 ? (
                <>
                  <span style={{color: '#ef4444'}}>{Math.round(p.price * (1 - p.discount_percent/100)).toLocaleString()} ₽</span>
                  <small style={{textDecoration: 'line-through', color: '#64748b', marginLeft: '10px'}}>{Number(p.price).toLocaleString()} ₽</small>
                </>
              ) : <span>{Number(p.price).toLocaleString()} ₽</span>}
            </div>
            
            <div className="admin__card-actions">
              <button onClick={() => handleEdit(p)} className="admin__button admin__button_outline admin__button_full">✏️ Редактировать</button>
              <button onClick={() => {setProductToDelete(p); setIsDeleteModalOpen(true)}} className="admin__button admin__button_outline admin__button_danger">🗑️</button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="admin__overlay">
          <div className="admin__card admin__card_modal admin__card_scrollable">
            <h2 className="admin__title">{selectedProduct ? 'Редактирование' : 'Новый товар'}</h2>
            
            <form onSubmit={handleSubmit} className="admin__form">
              <div className="admin__form-row">
                <div className="admin__form-group-flex-2">
                  <label className="admin__label">Название товара</label>
                  <input className="admin__input" value={formData.name_product} onChange={e => setFormData({...formData, name_product: e.target.value})} required />
                </div>
                <div className="admin__form-group-flex-1">
                  <label className="admin__label">Категория</label>
                  <select className="admin__select" value={formData.id_category} onChange={e => setFormData({...formData, id_category: e.target.value})}>
                    <option value="">Выберите категорию</option>
                    {categories?.map(c => <option key={c.id_category} value={c.id_category}>{c.name_category}</option>)}
                  </select>
                </div>
              </div>

              <div className="admin__form-row">
                <div className="admin__form-group-flex-1">
                  <label className="admin__label">Цена (₽)</label>
                  <input className="admin__input" type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
                </div>
                <div className="admin__form-group-flex-1">
                  <label className="admin__label">Скидка (%)</label>
                  <input className="admin__input" type="number" value={formData.discount_percent} onChange={e => setFormData({...formData, discount_percent: e.target.value})} />
                </div>
                <div className="admin__form-group-flex-1">
                  <label className="admin__label">Статус</label>
                  <select className="admin__select" value={formData.id_status} onChange={e => setFormData({...formData, id_status: e.target.value})}>
                    <option value="">Без статуса</option>
                    {statuses?.map(s => <option key={s.id_status} value={s.id_status}>{s.name_status}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="admin__label">Описание</label>
                <textarea className="admin__textarea" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>

              <div className="admin__section-box">
                <div className="admin__section-header">
                  <h4 className="admin__section-title">Характеристики</h4>
                  <button type="button" onClick={addSpecRow} className="admin__button admin__button_outline admin__button_small">+ Добавить</button>
                </div>
                {specs.map((s, index) => (
                  <div key={index} className="admin__component-row">
                    <input className="admin__input admin__input_flex-1" placeholder="Свойство" value={s.name} onChange={e => handleSpecChange(index, 'name', e.target.value)} />
                    <input className="admin__input admin__input_flex-2" placeholder="Значение" value={s.value} onChange={e => handleSpecChange(index, 'value', e.target.value)} />
                    <button type="button" onClick={() => removeSpecRow(index)} className="admin__button admin__button_danger admin__button_square">×</button>
                  </div>
                ))}
              </div>

              <div>
                <label className="admin__label">Изображения</label>
                <div className="admin__gallery-grid">
                  {existingImages.map((img, i) => (
                    <div key={`exist-${i}`} className="admin__preview" style={{position: 'relative'}}>
                      <img className="admin__preview-image" src={`${API_URL}/static/${img}`} alt="" />
                      <button type="button" onClick={() => markExistingImageForDeletion(i)} className="admin__preview-remove admin__preview-remove_existing">×</button>
                    </div>
                  ))}

                  {uploadedImages.map((file, i) => (
                    <div key={`new-${i}`} className="admin__preview admin__preview_new" style={{position: 'relative'}}>
                      <img className="admin__preview-image" src={URL.createObjectURL(file)} alt="" />
                      <button type="button" onClick={() => removeNewFile(i)} className="admin__preview-remove">×</button>
                    </div>
                  ))}

                  <label className="admin__file-label-box">
                    <span className="admin__file-plus">+</span>
                    <input type="file" multiple hidden onChange={handleFileSelect} accept="image/*" />
                  </label>
                </div>
              </div>

              <div className="admin__checkbox-container">
                <input type="checkbox" id="is_p" className="admin__checkbox" checked={formData.is_public} onChange={e => setFormData({...formData, is_public: e.target.checked})} />
                <label htmlFor="is_p" className="admin__checkbox-label">Опубликовать</label>
              </div>

              <div className="admin__form-actions">
                <button type="submit" className="admin__button admin__button_primary admin__button_flex-2" disabled={loading}>Сохранить</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="admin__button admin__button_outline admin__button_flex-1">Отмена</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="admin__overlay">
          <div className="admin__card admin__card_modal admin__card_centered">
            <h2>Удалить товар?</h2>
            <div className="admin__form-actions">
              <button onClick={confirmDelete} className="admin__button admin__button_danger admin__button_flex-1">Да, удалить</button>
              <button onClick={() => setIsDeleteModalOpen(false)} className="admin__button admin__button_outline admin__button_flex-1">Нет</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminGoods;