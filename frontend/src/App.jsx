import { useEffect, useState } from 'react'
import {BrowserRouter,Route,Routes} from "react-router-dom"
import Register from './Router/Register'
import Login from './Router/Login'
import Bookshops from './Router/Bookshops'
import Dashboardseller from './Router/Dashboardseller'
import Dashboardbuyer from './Router/Dashboardbuyer'
import Home from './Router/Home'
import BookUpload from './Router/Bookupload'
import BookDetails from './Router/Bookdetails'
import OrderForm from './Router/OrderForm'
import Bookshoplogin from './Router/Bookshoplogin'
import Dashboardbookshop from './Router/Dashboardbookshop'
import OrderFormseller from './Router/OrderFormseller'


function App() {


  return (
   <BrowserRouter>
   <Routes>
    <Route path="/register" element={<Register/>}/>
    <Route path="/login"  element={<Login/>}/>
    <Route path="/bookshops"  element={<Bookshops/>}/>
    <Route path="/bookshoplogin"  element={<Bookshoplogin/>}/>
    <Route path='/seller-dashboard' element={<Dashboardseller/>}/>
     <Route path='/buyer-dashboard' element={<Dashboardbuyer/>}/>
     <Route path='/bookshop-dashboard' element={<Dashboardbookshop/>}/>
     <Route path='/bookupload' element={<BookUpload/>}/>
     <Route path="/book/:id" element={<BookDetails />} />
      <Route path="/orders/create/bookshop" element={<OrderForm />} />
      <Route path="/orders/create/seller" element={<OrderFormseller />} />
     <Route path='/' element={<Home/>}/>
   </Routes>
   
   </BrowserRouter>
  )
}

export default App
