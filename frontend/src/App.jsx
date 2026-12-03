import React from 'react'
import {BrowserRouter as  Router, Routes, Route} from 'react-router-dom';
import {Navbar} from './components/Navbar';
import {Footer} from './components/Footer';
import {Home} from './pages/Home'
import ReturnPolicy from './pages/ReturnPolicy';
import About from './pages/About';
import Disclaimer from './pages/Disclaimer';
import {Login} from './pages/Login';
import { Register } from './pages/Register';
import ProductDetails from './pages/ProductDetails'; 
import Cart from './pages/Cart';
import Checkout from './pages/Checkout'
import Shop from './pages/Shop';
import Profile from './pages/Profile'
import VerifyOTP from './pages/VerifyOTP'
import ForgotPassword from './pages/ForgotPassword';
import VerifyResetOTP from './pages/VerifyResetOTP';
import ResetPassword from './pages/ResetPassword';
import AdminDashboard from './admin/AdminDashboard';
import AdminOrders from './admin/AdminOrders';
import AdminProducts from './admin/AdminProducts';
import AdminUsers from './admin/AdminUsers';
import AddProduct from './admin/AddProduct';
import EditProduct from './admin/EditProduct';

export const App = () => {
  return (
    <Router>
      <Navbar/>
      <Routes>
        <Route path='/' element={<Home/>} ></Route>
        <Route path='/about' element={<About/>}></Route>
        <Route path='/disclaimer' element={<Disclaimer/>}></Route>
        <Route path='/Cart' element = {<Cart/>}></Route>
        <Route path='/shop' element = {<Shop/>}></Route>
        <Route path='/return' element={<ReturnPolicy/>}></Route>
        <Route path='/login' element={<Login/>}></Route>
        <Route path='/register' element={<Register/>}></Route>
        <Route path='/profile' element = {<Profile/>}></Route>
        <Route path='/products/:id' element ={<ProductDetails/>}></Route>
        <Route path='/checkout' element={<Checkout/>}></Route>
        <Route path='/verify-otp' element={<VerifyOTP/>}></Route>
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-reset-otp" element={<VerifyResetOTP />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/add-product" element={<AddProduct />} />
        <Route path="/admin/edit-product/:id" element={<EditProduct />} /> 
      </Routes> 
      <Footer/>     
    </Router>
      )
}



