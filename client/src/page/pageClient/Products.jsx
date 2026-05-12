import React from 'react'
import Banner from '../../components/banner/Banner'
import useFetchData from '../../hooks/useFetch';
import ProductCard from '../../components/product/ProductCard';

const Products = () => {
    const { data: products, loading: prodLoading } = useFetchData('/server/products');

    if ( prodLoading) {
        return <div className="wrap">Загрузка контента...</div>;
    }
  return (
    
    <>
      <Banner/>
      <main className="wrap">
        {products?.filter(item => item.is_public).length > 0 && (
            <section className="sale">
                <h2 className="title title_md title_exbolt">Комплектующие</h2>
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
    </>
  )
}

export default Products
