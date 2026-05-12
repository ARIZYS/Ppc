import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetchData from '../../hooks/useFetch'; // Проверь путь к хуку (в прошлом сообщении был useFetch)
import { $authHost } from '../../http/index';

const AdminBuilds = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [selectedBuild, setSelectedBuild] = useState(null);
  const [buildToDelete, setBuildToDelete] = useState(null);

  const [formData, setFormData] = useState({
    name_build: '',
    description: '',
    total_price: '',
    discount_percent: 0,
    is_public: true,
    id_status: '',
  });

  const [componentList, setComponentList] = useState([{ name: '', value: '' }]);
  const [existingImages, setExistingImages] = useState([]);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [imagesToRemove, setImagesToRemove] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: builds, loading: buildsLoading, refetch } = useFetchData('/server/pc_builds', { auth: true });
  
  
  const { data: statuses } = useFetchData('/server/products/statuses', { auth: true });

  const [availableComponents, setAvailableComponents] = useState([]);

  useEffect(() => {
    if (builds) {
      const uniqueComps = new Map();
      builds.forEach(b => {
        b.Components?.forEach(c => {
          const key = `${c.name_component}:${c.value_component}`;
          if (!uniqueComps.has(key)) {
            uniqueComps.set(key, { name: c.name_component, value: c.value_component });
          }
        });
      });
      setAvailableComponents(Array.from(uniqueComps.values()));
    }
  }, [builds]);

  const addComponentRow = () => setComponentList([...componentList, { name: '', value: '' }]);

  const addFromDatabase = (comp) => {
    setComponentList([...componentList, { name: comp.name, value: comp.value }]);
    setIsLookupOpen(false);
  };

  const removeComponentRow = (index) => setComponentList(componentList.filter((_, i) => i !== index));

  const handleComponentChange = (index, field, value) => {
    const newList = [...componentList];
    newList[index][field] = value;
    setComponentList(newList);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setUploadedImages([...uploadedImages, ...files]);
  };

  const removeNewFile = (index) => setUploadedImages(uploadedImages.filter((_, i) => i !== index));

  const markExistingImageForDeletion = (imgUrl, index) => {
    setImagesToRemove(prev => [...prev, imgUrl]);
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleCreateNew = () => {
    resetForm();
    setSelectedBuild(null);
    setIsModalOpen(true);
  };

  const handleEdit = (build) => {
    setSelectedBuild(build);
    setFormData({
      name_build: build.name_build,
      description: build.description || '',
      total_price: build.total_price,
      discount_percent: build.discount_percent || 0,
      is_public: build.is_public,
      id_status: build.id_status || '',
    });

    const formattedComponents = build.Components?.length > 0
      ? build.Components.map(c => ({ name: c.name_component, value: c.value_component }))
      : [{ name: '', value: '' }];

    setComponentList(formattedComponents);
    setExistingImages(build.images || []);
    setUploadedImages([]);
    setImagesToRemove([]);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name_build: '',
      description: '',
      total_price: '',
      discount_percent: 0,
      is_public: true,
      id_status: '' 
    });
    setComponentList([{ name: '', value: '' }]);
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
      data.append('name_build', formData.name_build);
      data.append('description', formData.description);
      data.append('total_price', formData.total_price || 0);
      data.append('discount_percent', formData.discount_percent || 0);
      data.append('is_public', formData.is_public);
      data.append('id_status', formData.id_status); 

      const componentsToSave = componentList
        .filter(c => c.name.trim() || c.value.trim())
        .map(c => ({ name: c.name, value: c.value }));

      data.append('components', JSON.stringify(componentsToSave));

      if (imagesToRemove.length > 0) {
        data.append('remove_images', JSON.stringify(imagesToRemove));
      }

      uploadedImages.forEach(file => data.append('images', file));

      if (selectedBuild) {
        await $authHost.put(`/server/pc_builds/${selectedBuild.id_build}`, data);
      } else {
        await $authHost.post('/server/pc_builds', data);
      }

      setIsModalOpen(false);
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка при сохранении данных');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await $authHost.delete(`/server/pc_builds/${buildToDelete.id_build}`);
      setIsDeleteModalOpen(false);
      refetch();
    } catch (err) {
      alert('Ошибка при удалении');
    }
  };

  if (buildsLoading) return <div className="admin">Загрузка...</div>;

  return (
    <div className="admin">
      <header className="admin__header">
        <h1 className="admin__title">Управление сборками</h1>
        <div className="admin__header-actions">
          <button onClick={handleCreateNew} className="admin__button admin__button_primary">+ Создать сборку</button>
        </div>
      </header>

      <div className="admin__grid">
        {builds?.map(build => (
          <div key={build.id_build} className="admin__card">
            <div className="admin__image-wrapper">
              <img
                className="admin__image"
                src={build.images?.[0] ? `${import.meta.env.VITE_API_URL}/static/${build.images[0]}` : '/placeholder.png'}
                alt=""
              />
              <div className="admin__badges-container admin__badge_absolute">
                <span className={`admin__badge ${build.is_public ? 'admin__badge_progress' : 'admin__badge_pending'}`}>
                  {build.is_public ? 'Публичная' : 'Черновик'}
                </span>
                {build.ProductStatus && (
                  <span className="admin__badge admin__badge_info">
                    {build.ProductStatus.name_status}
                  </span>
                )}
              </div>
            </div>

            <h3 className="admin__card-title">{build.name_build}</h3>
            <div className="admin__price-tag">
              {build.discount_percent > 0 ? (
                <>
                  <span style={{ textDecoration: 'line-through', opacity: 0.5, fontSize: '0.8em', color: 'var(--text-muted)' }}>
                    {Number(build.total_price).toLocaleString()} ₽
                  </span>
                  <span style={{ marginLeft: '8px', color: 'var(--primary)' }}>
                    {Number(build.total_price - (build.total_price * build.discount_percent / 100)).toLocaleString()} ₽
                  </span>
                </>
              ) : (
                <span>{Number(build.total_price).toLocaleString()} ₽</span>
              )}
            </div>

            <div className="admin__card-actions">
              <button onClick={() => handleEdit(build)} className="admin__button admin__button_outline admin__button_full">✏️ Редактировать</button>
              <button onClick={() => { setBuildToDelete(build); setIsDeleteModalOpen(true) }} className="admin__button admin__button_outline admin__button_danger">🗑️</button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="admin__overlay">
          <div className="admin__card admin__card_modal admin__card_scrollable">
            <h2 className="admin__title">{selectedBuild ? 'Редактирование сборки' : 'Новая сборка'}</h2>

            <form onSubmit={handleSubmit} className="admin__form">

              <div className="admin__form-row" style={{ gridTemplateColumns: '1fr' }}>
                <div className="admin__form-group">
                  <label className="admin__label">Название сборки</label>
                  <input className="admin__input" value={formData.name_build} onChange={e => setFormData({ ...formData, name_build: e.target.value })} required />
                </div>
              </div>

              <div className="admin__form-row">
                <div className="admin__form-group-flex-1">
                  <label className="admin__label">Базовая цена (₽)</label>
                  <input className="admin__input" type="number" value={formData.total_price} onChange={e => setFormData({ ...formData, total_price: e.target.value })} required />
                </div>
                <div className="admin__form-group-flex-1">
                  <label className="admin__label">Скидка (%)</label>
                  <input className="admin__input" type="number" value={formData.discount_percent} onChange={e => setFormData({ ...formData, discount_percent: e.target.value })} />
                </div>
              </div>
              <div className="admin__form-group">
                <label className="admin__label">Статус (метка на сайте)</label>
                <select 
                  className="admin__input" 
                  value={formData.id_status} 
                  onChange={e => setFormData({ ...formData, id_status: e.target.value })}
                  required
                >
                  <option value="">-- Выберите статус --</option>
                  {statuses?.map(s => (
                    <option key={s.id_status} value={s.id_status}>
                      {s.name_status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin__form-group">
                <label className="admin__label">Описание для сайта</label>
                <textarea className="admin__textarea" rows="4" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
              </div>

              <div className="admin__section-box">
                <div className="admin__section-header">
                  <h4 className="admin__section-title">Технические характеристики</h4>
                  <div className="admin__header-actions" style={{ gap: '8px' }}>
                    <button type="button" onClick={() => setIsLookupOpen(true)} className="admin__button admin__button_outline admin__button_small">🔍 Из базы</button>
                    <button type="button" onClick={addComponentRow} className="admin__button admin__button_outline admin__button_small">+ Добавить</button>
                  </div>
                </div>

                {componentList.map((comp, index) => (
                  <div key={index} className="admin__component-row">
                    <input className="admin__input admin__input_flex-1" placeholder="Тип (напр. Процессор)" value={comp.name} onChange={e => handleComponentChange(index, 'name', e.target.value)} />
                    <input className="admin__input admin__input_flex-2" placeholder="Модель" value={comp.value} onChange={e => handleComponentChange(index, 'value', e.target.value)} />
                    <button type="button" onClick={() => removeComponentRow(index)} className="admin__button admin__button_danger admin__button_square">×</button>
                  </div>
                ))}
              </div>

              <div className="admin__gallery-section">
                <label className="admin__label">Галерея изображений</label>
                <div className="admin__gallery-grid">
                  {existingImages.map((img, i) => (
                    <div key={`exist-${i}`} className="admin__preview" style={{ position: 'relative', overflow: 'visible' }}>
                      <img className="admin__preview-image" src={`${import.meta.env.VITE_API_URL}/static/${img}`} alt="" />
                      <button type="button" onClick={() => markExistingImageForDeletion(img, i)} className="admin__preview-remove admin__preview-remove_existing">✕</button>
                    </div>
                  ))}

                  {uploadedImages.map((file, i) => (
                    <div key={`new-${i}`} className="admin__preview admin__preview_new" style={{ position: 'relative', overflow: 'visible' }}>
                      <img className="admin__preview-image" src={URL.createObjectURL(file)} alt="" />
                      <button type="button" onClick={() => removeNewFile(i)} className="admin__preview-remove">✕</button>
                    </div>
                  ))}

                  <label className="admin__file-label-box">
                    <span className="admin__file-plus">+</span>
                    <input type="file" multiple hidden onChange={handleFileSelect} accept="image/*" />
                  </label>
                </div>
              </div>

              <div className="admin__checkbox-container">
                <input type="checkbox" id="is_public" className="admin__checkbox" checked={formData.is_public} onChange={e => setFormData({ ...formData, is_public: e.target.checked })} />
                <label htmlFor="is_public" className="admin__checkbox-label">Опубликовать на сайте</label>
              </div>

              {error && <div className="admin__error">{error}</div>}

              <div className="admin__form-actions">
                <button type="submit" className="admin__button admin__button_primary admin__button_flex-2" disabled={loading}>
                  {loading ? 'Загрузка...' : 'Сохранить изменения'}
                </button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="admin__button admin__button_outline admin__button_flex-1">Отмена</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ОКНО ВЫБОРА КОМПОНЕНТА */}
      {isLookupOpen && (
        <div className="admin__overlay" style={{ zIndex: 2000 }}>
          <div className="admin__card admin__card_modal" style={{ maxWidth: '500px' }}>
            <h3 className="admin__title">Выбрать из существующих</h3>
            <input
              className="admin__input"
              placeholder="Поиск..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ margin: '15px 0' }}
            />
            <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
              {availableComponents
                .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.value.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((comp, i) => (
                  <div
                    key={i}
                    style={{ padding: '12px', borderBottom: '1px solid var(--border)', cursor: 'pointer', fontSize: '14px' }}
                    onClick={() => addFromDatabase(comp)}
                    onMouseEnter={(e) => e.target.style.background = '#f1f5f9'}
                    onMouseLeave={(e) => e.target.style.background = 'transparent'}
                  >
                    <span style={{ color: 'var(--text-muted)' }}>{comp.name}:</span> <strong>{comp.value}</strong>
                  </div>
                ))}
            </div>
            <button onClick={() => setIsLookupOpen(false)} className="admin__button admin__button_outline admin__button_full" style={{ marginTop: '15px' }}>Закрыть</button>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="admin__overlay">
          <div className="admin__card admin__card_modal admin__card_centered">
            <h2 className="admin__title">Удалить сборку?</h2>
            <p className="admin__text-muted">Это действие нельзя будет отменить.</p>
            <div className="admin__form-actions">
              <button onClick={confirmDelete} className="admin__button admin__button_primary admin__button_danger admin__button_flex-1">Да, удалить</button>
              <button onClick={() => setIsDeleteModalOpen(false)} className="admin__button admin__button_outline admin__button_flex-1">Отмена</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBuilds;