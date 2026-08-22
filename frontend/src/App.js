'use client'
import './App.css'

import { useState } from 'react'
import { HomeIcon } from '@heroicons/react/24/outline'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import QueueTable from './components/QueueTable'

export default function App() {
  const navigation = [
    { name: 'Dashboard', href: '/', icon: HomeIcon, current: true },
  ]
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <>
      <div>
        <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          navigation={navigation}
        />

        <div className="lg:pl-72">
          <Navbar setSidebarOpen={setSidebarOpen} />
          <main className="py-10">
            <div className="px-4 sm:px-6 lg:px-8">{
              <QueueTable/>
            }</div>
          </main>
        </div>
      </div>
    </>
  )
}
