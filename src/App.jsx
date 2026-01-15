import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProductProvider } from './context/ProductContext';
import { Navbar } from './components';
import { ProductList, ProductForm, ProductDetail } from './pages';

function App() {
  return (
    <BrowserRouter>
      <ProductProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="max-w-6xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<ProductList />} />
              <Route path="/nuevo" element={<ProductForm />} />
              <Route path="/producto/:id" element={<ProductDetail />} />
            </Routes>
          </main>
        </div>
      </ProductProvider>
    </BrowserRouter>
  );
}

export default App;
