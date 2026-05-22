import React, { createContext, useContext, useState, useEffect } from 'react'

const RoleContext = createContext(null)

export function RoleProvider({ children }) {
  // Inicializamos el rol buscando en localStorage
  const [role, setRole] = useState(() => {
    const savedRole = localStorage.getItem('userRole')
    return savedRole || null
  })

  // Guardar en localStorage cuando cambie
  useEffect(() => {
    if (role) {
      localStorage.setItem('userRole', role)
    } else {
      localStorage.removeItem('userRole')
    }
  }, [role])

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  )
}

export function useRole() {
  return useContext(RoleContext)
}
