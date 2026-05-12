import React from 'react';
import Banner from '../../components/banner/Banner';
import ProductCard from '../../components/product/ProductCard';
import useFetchData from '../../hooks/useFetch'; 

const Home = () => {

    const { data: products, loading: prodLoading } = useFetchData('/server/products');
    

    const { data: builds, loading: buildsLoading } = useFetchData('/server/pc_builds');

    if (prodLoading || buildsLoading) {
        return <div className="wrap">Загрузка контента...</div>;
    }

    return (
        <>
            <Banner />
            <main className="wrap">
                {builds.filter(item => item.is_public && item.ProductStatus?.id_status === 2).length > 0 && (
                    <section className="offer">
                        <h2 className="title title_md title_exbolt">Горячие предложения</h2>
                        <div className="offer__cards">
                            {builds
                                .filter(item => item.is_public && item.ProductStatus?.id_status === 2)
                                .map(item => (
                                    <ProductCard 
                                        key={item.id_build} 
                                        type="offer" 
                                        data={{
                                            id: item.id_build,
                                            name: item.name_build,
                                            price: item.final_price,
                                            oldPrice: item.total_price,
                                            discount: item.discount_percent || 10,
                                            image: item.images?.[0] 
                                                ? `${import.meta.env.VITE_API_URL}/static/${item.images[0]}` 
                                                : '/placeholder.png',
                                            status: item.ProductStatus?.name_status 
                                        }} 
                                    />
                                ))
                            }
                        </div>
                    </section>
                )}

                {products?.filter(item => item.is_public && item.discount_percent > 0).length > 0 && (
                    <section className="sale">
                        <h2 className="title title_md title_exbolt">Скидки</h2>
                        <div className="sale__cards">
                            {products
                                .filter(item => item.is_public && item.discount_percent > 0)
                                .map(item => (
                                    <ProductCard 
                                        key={item.id_product} 
                                        type="sale" 
                                        data={{
                                            id:item.id_product,
                                            name: item.name_product,
                                            price: item.price,
                                            oldPrice: item.price_with_discount,
                                            discount: item.discount_percent,
                                            image: item.images?.[0] 
                                                ? `${import.meta.env.VITE_API_URL}/static/${item.images[0]}` 
                                                : '/placeholder.png',
                                            status: item.ProductStatus?.name_status 
                                        }} 
                                    />
                                ))
                            }
                        </div>
                    </section>
                )}
                
            </main>
            {}
        </>
    );
};

export default Home;