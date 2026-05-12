import { useState } from 'react'
import "./style.css"
import Header from './components/header/Header'
import Footer from './components/footer/Footer'
import AppRouter from './router/AppRouter'
import Nav from './components/nav/Nav'

function App() {

  return (
    <>
      <Header/>
      <Nav/>
      <AppRouter/>
      <Footer/>
    </>
  )
}

export default App
