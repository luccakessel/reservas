'use client'

import { deleteService } from '@/app/actions/services'

interface DeleteButtonProps {
  serviceId: string
  children: React.ReactNode
}

export default function DeleteButton({ serviceId, children }: DeleteButtonProps) {
  const handleDelete = async () => {
    if (confirm('¿Estás seguro de que quieres eliminar este servicio? Esta acción no se puede deshacer.')) {
      try {
        await deleteService(serviceId)
        // Recargar la página para mostrar los cambios
        window.location.reload()
      } catch (error) {
        if (error instanceof Error) {
          alert(`Error: ${error.message}`)
        } else {
          alert('Error al eliminar el servicio')
        }
        console.error(error)
      }
    }
  }

  return (
    <button className="btn" onClick={handleDelete}>
      {children}
    </button>
  )
}
