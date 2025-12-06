# Frontend – Tenpo Challenge (React + Vite + TypeScript)

Este proyecto es el **frontend** del Challenge FullStack.  
Fue desarrollado usando **React**, **Vite**, **TypeScript**, **Axios**, **Testing Library**, **Vitest** y está preparado para ejecutarse **localmente o con Docker**.

---

## 🚀 Tecnologías principales

- **React 18**
- **Vite**
- **TypeScript**
- **Axios** (cliente HTTP)
- **React Testing Library**
- **Vitest** (unit testing)
- **Nginx** (para el build en Docker)

---

## 📁 Estructura del proyecto

```
frontend/
│── src/
│   ├── api/
│   │   └── transactionApi.ts
│   ├── components/
│   │   ├── TransactionForm.tsx
│   │   └── TransactionList.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── styles...
│── public/
│── Dockerfile
│── docker-compose.yml
│── tsconfig.json
│── tsconfig.app.json
│── vite.config.ts
│── package.json
│── .env
```

---

## ⚙️ Variables de entorno

El frontend usa un archivo `.env`:

```
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

Esto permite que el frontend se comunique con el backend dentro del mismo `docker-compose`.

---

## ▶️ Ejecución Local

### 1. Instalar dependencias

```
npm install
```

### 2. Levantar en modo desarrollo

```
npm run dev
```

La app estará disponible en:

👉 http://localhost:5173

---

## 🧪 Ejecutar tests

```
npm test
```

Los tests incluyen validaciones del formulario y del listado dinámico de transacciones (ordenamiento).

---

## 🐳 Ejecutar con Docker

El frontend está preparado con un Dockerfile **multistage** que:

✓ Construye el proyecto (Vite build)  
✓ Sirve los archivos estáticos con **Nginx**

### 1. Build y ejecución

```
docker build -t tenpo-frontend .
docker run -p 5173:80 tenpo-frontend
```

> Nota: se expone por **80 dentro del contenedor** porque es servido por Nginx.

---

## 🐳 Ejecutar frontend dentro del `docker-compose` principal

Si estás usando el stack completo (frontend + backend + DB), el `docker-compose.yml` lo monta así:

```
frontend:
  build:
    context: ./frontend
    dockerfile: Dockerfile
  container_name: tenpo-frontend
  depends_on:
    - backend
  environment:
    VITE_API_BASE_URL: http://localhost:8080/api/v1
  ports:
    - "5173:80"
```

Luego simplemente ejecutas desde la raíz del proyecto:

```
docker compose up --build
```

Y podrás acceder al frontend:

👉 http://localhost:5173

---

## 📌 Funcionalidades principales

### ✔️ Formulario de creación de transacciones
- Validación de campos
- Manejo de errores del backend
- Limpieza automática del formulario
- Integración con API real

### ✔️ Listado de transacciones
- Tabla dinámica
- Click en encabezados para ordenar asc/desc
- Formato de fechas legible
- Manejo de lista vacía

---

## 📁 Scripts útiles

| Script | Acción |
|-------|--------|
| `npm run dev` | Levanta modo desarrollo |
| `npm run build` | Compila el proyecto |
| `npm run preview` | Sirve el build localmente |
| `npm test` | Ejecuta los tests con Vitest |

---
