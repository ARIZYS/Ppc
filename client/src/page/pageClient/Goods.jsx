import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import useFetchData from '../../hooks/useFetch';
import useCart from '../../hooks/useCart'; // Путь к вашему хуку

const Goods = () => {
    const { prefix, id } = useParams();
    const { addToCart } = useCart();
    
    // Состояние для активной большой картинки
    const [mainImage, setMainImage] = useState(null);

    const endpoint = prefix === 'p' ? 'products' : 'pc_builds';
    const { data: products, loading: prodLoading } = useFetchData(`/server/${endpoint}/${id}`);

    // Устанавливаем первое изображение как главное, когда данные загружены
    useEffect(() => {
        if (products?.images?.length > 0) {
            setMainImage(products.images[0]);
        }
    }, [products]);

    if (prodLoading) {
        return <div className="wrap">Загрузка контента...</div>;
    }

    if (!products) {
        return <div className="wrap">Товар не найден</div>;
    }

    const apiUrl = import.meta.env.VITE_API_URL + "/static/";

    // Функция для добавления в корзину
    const handleAddToCart = () => {
        const productToCart = {
            id: `${prefix}${id}`, // Уникальный ID с префиксом
            name: products?.name_product || products?.name_build,
            price: products?.price || products?.total_price || 0,
            image: mainImage,
        };
        addToCart(productToCart);
        alert('Товар добавлен в корзину!');
    };

    return (
        <div className="wrap">
            <section className="main_goods">
                <div className="slider_goods">
                    {/* Список миниатюр */}
                    <div className="slidrs_goods">
                        {products.images && products.images.map((image, index) => (
                            <img 
                                key={index} 
                                className={`slider-goods__item ${mainImage === image ? 'active' : ''}`} 
                                src={apiUrl + image} 
                                alt={`Миниатюра ${index + 1}`} 
                                onClick={() => setMainImage(image)} // Меняем главное фото
                                style={{ cursor: 'pointer', border: mainImage === image ? '2px solid #bead8e' : 'none' }}
                            />
                        ))}
                    </div>
                    {/* Большое изображение */}
                    <div className="main-image-container">
                        <img 
                            className="slider-goods__main" 
                            src={apiUrl + mainImage} 
                            alt="Главное изображение"
                        />
                    </div>
                </div>

                <div className="main-goods__info">
                    <p className="sub-desc">{prefix === 'p' ? 'Товар' : 'Сборка'}</p>
                    <h1 className="title title_sm title_smbolt">
                        {products?.name_product || products?.name_build}
                    </h1>
                    <p className="desc desc_md desc_medium">
                        {products?.description}
                    </p>
                    
                    <div className="goods-color">
                        <div className="goods__price">
                            <p className="desc desc_lg desc_gray">
                                {Number(products?.price || products?.total_price).toLocaleString()} ₽
                            </p>
                        </div>
                    </div>
                    
                    <button 
                        onClick={handleAddToCart}
                        className="button button_bg button_beige button_bolt"
                    >
                        Добавить в корзину
                    </button>
                </div>
            </section>

            <section className="goods__characteristics">
                <h2 className="title title_md title_smbolt">Технические характеристики</h2>
                <ul className="goods__characteristics-list">
                    {(products?.specs || products?.Components)?.map((spec, index) => (
                        <li key={index} className="goods__characteristics-item">
                            <p className="desc desc_bg desc_medium">
                                {spec.name_component}
                            </p>
                            <p className="desc desc_md desc_medium">
                                {spec.value_component}
                            </p>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
};

export default Goods;