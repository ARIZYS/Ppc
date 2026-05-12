import React, { useState, useEffect } from 'react';
import { $host } from '../../http';
import { Link } from 'react-router-dom';
import { PERSONAL_ROUTE } from '../../router/path';

const Service = () => {
    const [loading, setLoading] = useState(false);
    const [idType, setIdType] = useState(1);
    const [formData, setFormData] = useState({
        customer_name: '',
        phone: '',
        problem_description: ''
    });
    
    const [warrantyPhoto, setWarrantyPhoto] = useState(null);
    const [devicePhoto, setDevicePhoto] = useState(null);

    const [warrantyPhotoPreview, setWarrantyPhotoPreview] = useState(null);
    const [devicePhotoPreview, setDevicePhotoPreview] = useState(null);

    useEffect(() => {
        if (warrantyPhoto) {
            setWarrantyPhotoPreview(URL.createObjectURL(warrantyPhoto));
        } else {
            setWarrantyPhotoPreview(null);
        }
        return () => {
            if (warrantyPhotoPreview) URL.revokeObjectURL(warrantyPhotoPreview);
        };
    }, [warrantyPhoto]);

    useEffect(() => {
        if (devicePhoto) {
            setDevicePhotoPreview(URL.createObjectURL(devicePhoto));
        } else {
            setDevicePhotoPreview(null);
        }
        return () => {
            if (devicePhotoPreview) URL.revokeObjectURL(devicePhotoPreview);
        };
    }, [devicePhoto]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        data.append('customer_name', formData.customer_name);
        data.append('phone', formData.phone);
        data.append('problem_description', formData.problem_description);
        data.append('id_type', idType);
        data.append('id_status', 1);

        if (warrantyPhoto) data.append('warranty_photo', warrantyPhoto);
        if (devicePhoto) data.append('device_photo', devicePhoto);

        try {
            const response = await $host.post('/server/service', data);
            alert(response.data.message || 'Заявка отправлена!');
            setFormData({ customer_name: '', phone: '', problem_description: '' });
            setWarrantyPhoto(null);
            setDevicePhoto(null);
        } catch (error) {
            alert(error.response?.data?.message || 'Ошибка при отправке');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="wrap">
            <section className="form">
                <h1 className="title title_md title_exbolt">Услуги</h1>
                <div className="form__tab">
                    <button 
                        type="button"
                        onClick={() => setIdType(1)}
                        className={`button button_bg button_bolt ${idType === 1 ? 'button_beige' : 'button_ng'}`}
                    >
                        Ремонт
                    </button>
                    <button 
                        type="button"
                        onClick={() => setIdType(2)}
                        className={`button button_bg button_bolt ${idType === 2 ? 'button_beige' : 'button_ng'}`}
                    >
                        Чистка
                    </button>
                    <button 
                        type="button"
                        onClick={() => setIdType(3)}
                        className={`button button_bg button_bolt ${idType === 3 ? 'button_beige' : 'button_ng'}`}
                    >
                        Диагностика
                    </button>
                </div>
                <form onSubmit={handleSubmit}>
                    <span>
                        <h3 className="title title_lt">Имя</h3>
                        <input 
                            type="text" 
                            value={formData.customer_name}
                            onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
                            required
                        />
                    </span>
                    <span>
                        <h3 className="title title_lt">Телефон</h3>
                        <input 
                            type="text"
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                            required
                        />
                    </span>
                    <span>
                        <h3 className="title title_lt">Описание проблемы</h3>
                        <textarea 
                            value={formData.problem_description}
                            onChange={(e) => setFormData({...formData, problem_description: e.target.value})}
                        ></textarea>
                    </span>
                    <span>
                        <h3 className="title title_lt">Фотография гарантии</h3>
                        <div className="form-input_file">
                            {warrantyPhotoPreview ? (
                                <img src={warrantyPhotoPreview} alt="Превью гарантии" className="preview-image" />
                            ) : (
                                <img src="/img/img.svg" alt="Загрузить фото" className="upload-icon" />
                            )}
                            <input 
                                type="file" 
                                onChange={(e) => setWarrantyPhoto(e.target.files[0])}
                                accept="image/*"
                            />
                        </div>
                    </span>
                    <span>
                        <h3 className="title title_lt">Фотография оборудование</h3>
                        <div className="form-input_file">
                            {devicePhotoPreview ? (
                                <img src={devicePhotoPreview} alt="Превью оборудования" className="preview-image" />
                            ) : (
                                <img src="/img/img.svg" alt="Загрузить фото" className="upload-icon" />
                            )}
                            <input 
                                type="file" 
                                onChange={(e) => setDevicePhoto(e.target.files[0])}
                                accept="image/*"
                            />
                        </div>
                    </span>
                     <span>
                        <input type="checkbox" required />
                        <Link to={PERSONAL_ROUTE} className="desc desc_sm">
                            Я ознакомился/ась и согласен/а с “Политикой обработки персональных данных”
                        </Link>
                    </span>
                    <button 
                        type="submit" 
                        disabled={loading}
                        className="button button_bg button_beige button_bolt"
                    >
                        {loading ? 'Отправка...' : 'Оформить услугу'}
                    </button>
                </form>
                <p className="desc desc_md">* Если у вас закончилась гарантия или вы покупали оборудование не у нас, то “Фото гарантии” не нужно заполнять</p>
            </section>
        </main>
    )
}

export default Service;