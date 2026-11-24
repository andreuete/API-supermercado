import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '../components/AppLayout'
import StorefrontLayout from '../components/storefront/StorefrontLayout'
import { FormSkeleton } from '../components/Skeleton'
import { useAuth } from '../context/AuthContext'
import Login from '../pages/Login'
import ProtectedRoute from './ProtectedRoute'

const Home = lazy(() => import('../pages/storefront/Home'))
const Shop = lazy(() => import('../pages/storefront/Shop'))
const StoreProductDetails = lazy(() => import('../pages/storefront/ProductDetails'))
const ProductList = lazy(() => import('../pages/product/List'))
const ProductCreate = lazy(() => import('../pages/product/Create'))
const ProductEdit = lazy(() => import('../pages/product/Edit'))
const ProductDetail = lazy(() => import('../pages/product/Detail'))
const BrandList = lazy(() => import('../pages/brand/List'))
const BrandCreate = lazy(() => import('../pages/brand/Create'))
const BrandEdit = lazy(() => import('../pages/brand/Edit'))
const CategoryList = lazy(() => import('../pages/category/List'))
const CategoryCreate = lazy(() => import('../pages/category/Create'))
const CategoryEdit = lazy(() => import('../pages/category/Edit'))
const VariantList = lazy(() => import('../pages/variant/List'))
const VariantCreate = lazy(() => import('../pages/variant/Create'))
const VariantEdit = lazy(() => import('../pages/variant/Edit'))
const UserList = lazy(() => import('../pages/user/List'))
const UserCreate = lazy(() => import('../pages/user/Create'))
const UserEdit = lazy(() => import('../pages/user/Edit'))
const Profile = lazy(() => import('../pages/Profile'))
const RoleList = lazy(() => import('../pages/role/List'))
const RoleCreate = lazy(() => import('../pages/role/Create'))
const RoleEdit = lazy(() => import('../pages/role/Edit'))

export default function AppRoutes() {
  const { isAuthenticated } = useAuth()

  return <Suspense fallback={<div className="mx-auto max-w-4xl p-8"><div className="panel"><FormSkeleton /></div></div>}>
    <Routes>
      <Route element={<StorefrontLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:slug" element={<StoreProductDetails />} />
      </Route>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/admin" replace /> : <Login />}
      />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/admin" element={<ProductList />} />
        <Route path="/products" element={<Navigate to="/admin" replace />} />
        <Route path="/products/new" element={<ProductCreate />} />
        <Route path="/products/:id/edit" element={<ProductEdit />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/brands" element={<BrandList />} />
        <Route path="/brands/new" element={<BrandCreate />} />
        <Route path="/brands/:id/edit" element={<BrandEdit />} />
        <Route path="/categories" element={<CategoryList />} />
        <Route path="/categories/new" element={<CategoryCreate />} />
        <Route path="/categories/:id/edit" element={<CategoryEdit />} />
        <Route path="/variants" element={<VariantList />} />
        <Route path="/variants/new" element={<VariantCreate />} />
        <Route path="/variants/:productId/:sku/edit" element={<VariantEdit />} />
        <Route path="/users" element={<ProtectedRoute permission="users:read"><UserList /></ProtectedRoute>} />
        <Route path="/users/new" element={<ProtectedRoute permission="users:write"><UserCreate /></ProtectedRoute>} />
        <Route path="/users/:id/edit" element={<ProtectedRoute permission="users:write"><UserEdit /></ProtectedRoute>} />
        <Route path="/roles" element={<ProtectedRoute permission="roles:read"><RoleList /></ProtectedRoute>} />
        <Route path="/roles/new" element={<ProtectedRoute permission="roles:write"><RoleCreate /></ProtectedRoute>} />
        <Route path="/roles/:id/edit" element={<ProtectedRoute permission="roles:write"><RoleEdit /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Suspense>
}