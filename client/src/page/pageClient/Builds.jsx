import React from 'react'
import Banner from '../../components/banner/Banner'
import useFetchData from '../../hooks/useFetch';
import ProductCard from '../../components/product/ProductCard';

const Builds = () => {
    const { data: builds, loading: buildsLoading } = useFetchData('/server/pc_builds');

    if ( buildsLoading) {
        return <div className="wrap">Загрузка контента...</div>;
    }
  return (
    
    <>
      <Banner/>
      <main className="wrap">
        {builds?.filter(item => item.is_public).length > 0 && (
            <section className="shir">
                <h2 className="title title_md title_exbolt">
                    Сборки
                </h2>
                <div className="shir__cards">
                    {builds
                        .filter(item => item.is_public)
                        .map(item => (
                            <ProductCard 
                                key={item.id_build} 
                                type="shir" 
                                data={{
                                    id:item.id_build,
                                    name: item.name_build,
                                    price: item.final_price,
                                    specs: item.Components, 
                                    image: item.images?.[0] 
                                        ? `${import.meta.env.VITE_API_URL}/static/${item.images[0]}` 
                                        : '/placeholder.png',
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

export default Builds
