import { dataService } from '@/services/dataService'

export default async function DebugClientes() {
  const clientes = await dataService.getClientes()

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Debug - Clientes en Base de Datos</h1>
      
      <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 border">
        <h2 className="text-lg font-semibold mb-4">
          Total de clientes: {clientes.length}
        </h2>
        
        <div className="space-y-4">
          {clientes.map((cliente) => (
            <div key={cliente.id} className="p-4 bg-zinc-50 dark:bg-zinc-700 rounded-lg">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <strong>ID:</strong> {cliente.id}
                </div>
                <div>
                  <strong>Nombre:</strong> {cliente.nombre} {cliente.apellidos}
                </div>
                <div>
                  <strong>Email:</strong> {cliente.email}
                </div>
                <div>
                  <strong>Tipo:</strong> {cliente.tipoCliente}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
            Para hacer login como cliente:
          </h3>
          <p className="text-blue-800 dark:text-blue-200 text-sm">
            Usa cualquiera de los emails mostrados arriba con la contraseña: <code className="bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded">cliente123</code>
          </p>
        </div>
      </div>
    </div>
  )
} 