import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './shared/components';
import {
  ProductProvider,
  ProductList,
  ProductForm,
  ProductDetail,
} from './modules/products';

function App() {
  return (
    <BrowserRouter>
      <ProductProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="max-w-6xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<ProductList />} />
              <Route path="/new" element={<ProductForm />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/product/:id/edit" element={<ProductForm />} />
            </Routes>
          </main>
        </div>
      </ProductProvider>
    </BrowserRouter>
  );
}

export default App;
