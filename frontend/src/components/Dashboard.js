
import {HomeIcon, UsersIcon, ChartBarIcon, Cog6ToothIcon} from '@heroicons/react/24/outline'

export default function Dashboard(){
  const navigation = [
    {
      id: 1,
      name: 'Dashboard',
      icon: HomeIcon,
      current: true,
    },
    {
      id: 2,
      name: 'Queue',
      icon: UsersIcon,
      current: false,
    },
    {
      id: 3,
      name: 'Customers',
      icon: ChartBarIcon,
      current: false,
    },
    {
      id: 4,
      name: 'Users',
      icon: Cog6ToothIcon,
      current: false
    },
  ]

return (
  <>
    <div className="flex h-screen ">
      {/*Sidebar section*/}
      <section className="flex-[1] bg-gray-900 text-white">
        <div className="h-full text-white flex flex-col">
          {/*Logo section*/}
          <div className="flex gap-2 p-2">
            <img src="/logo192.png" className="h-6 w-6" />
            <p>Serve Right</p>
          </div>

          {/*Side Navigation*/}
          <nav className="flex flex-grow flex-1 px-4 py-6">
            <ul className="space-y-2 w-full">
              {navigation.map((item) => (
                <li key={item.id}>
                  <a
                    href="#"
                    className={`flex items-center gap-3 px-3 py-2 text-gray-400 rounded-md font-semibold ${item.current ? 'bg-gray-800 text-white': 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
                  >
                    <item.icon className="h-6 w-6" />
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto p-4 flex gap-2">
            <div className="flex items-center justify-center rounded-full bg-indigo-500 h-10 w-10 text-white font-semi-bold" alt="Receptionist's name">R</div>
            <div className="flex flex-col">
              <p className="text-white font-semibold">Rhodah Mutiso</p>
              <p className="text-xs text-gray-400">Reception</p>
            </div>
          </div>
        </div>
      </section>

      {/*Main section*/}
      <section className="flex-[3]">
        {/*Top Bar*/}
        <div className="text white">Dashboard</div>

        {/*Welcome*/}
        <main className="p-6">
          <h2 className="text-3xl font-bold text-gray-900">
            {' '}
            Welcome back, Rhodah
          </h2>
          <p className="text-sm mt-2 text-gray-600">
            {' '}
            Here's what's happening today
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 ">
            <div className="rounded-lg border border-gray-200 shadow-sm p-6">
              <h3 className="text-sm font-medium text-gray-500">
                Total customers
              </h3>
              <p className="mt-2 text-4xl font-bold text-gray-900">124</p>
            </div>

            <div className="rounded-lg border border-gray-200 shadow-sm p-6">
              <h3 className="text-sm font-medium text-gray-500">In Queue</h3>
              <p className="mt-2 text-4xl font-bold text-gray-900">7</p>
            </div>

            <div className="rounded-lg border border-gray-200 shadow-sm p-6">
              <h3 className="text-sm font-medium text-gray-500">
                Avg Wait Time
              </h3>
              <p className="mt-2 text-4xl font-bold text-gray-900">12 min</p>
            </div>
          </div>
        </main>
      </section>
    </div>
  </>
)
}