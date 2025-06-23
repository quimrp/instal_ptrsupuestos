import CredentialsProvider from "next-auth/providers/credentials"
import type { NextAuthOptions } from "next-auth"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contraseña", type: "password" }
      },
      async authorize(credentials) {
        console.log("🔐 Intento de login:", credentials?.email)
        
        if (!credentials?.email || !credentials?.password) {
          console.log("❌ Credenciales faltantes")
          return null
        }

        try {
          // Verificar si es admin
          if (credentials.email === "admin@presupuestos.com" && credentials.password === "admin123") {
            console.log("✅ Login de admin exitoso")
            return {
              id: "admin",
              email: "admin@presupuestos.com",
              name: "Administrador",
              clienteId: "admin"
            }
          }

          // Buscar cliente por email - usar import directo en lugar de fetch
          console.log("🌐 Cargando clientes desde archivo...")
          const fs = require('fs')
          const path = require('path')
          
          try {
            const clientesPath = path.join(process.cwd(), 'src/data/clientes.json')
            const clientesData = JSON.parse(fs.readFileSync(clientesPath, 'utf8'))
            const clientes = clientesData.clientes || []
            
            console.log("📋 Clientes encontrados:", clientes.length)
            console.log("🔍 Buscando cliente con email:", credentials.email)
            
            const cliente = clientes.find((c: any) => c.email === credentials.email)
            
            if (!cliente) {
              console.log("❌ Cliente no encontrado con email:", credentials.email)
              console.log("📧 Emails disponibles:", clientes.map((c: any) => c.email))
              return null
            }

            console.log("✅ Cliente encontrado:", cliente.nombre)

            if (credentials.password === "cliente123") {
              console.log("✅ Login de cliente exitoso:", cliente.email)
              return {
                id: cliente.id,
                email: cliente.email,
                name: `${cliente.nombre} ${cliente.apellidos}`,
                clienteId: cliente.id
              }
            }

            console.log("❌ Contraseña incorrecta para cliente:", cliente.email)
            return null
          } catch (error) {
            console.error("💥 Error leyendo archivo de clientes:", error)
            return null
          }
        } catch (error) {
          console.error("💥 Error en autenticación:", error)
          return null
        }
      }
    })
  ],
  session: {
    strategy: "jwt"
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/error"
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.clienteId = user.clienteId
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.clienteId = token.clienteId as string
      }
      return session
    }
  },
  secret: process.env.NEXTAUTH_SECRET || "dev-secret-key"
}
