# Green A-Eye 🌿👁️

## Identificador de Plantas y Enfermedades (Powered by Google Gemini API)

Aplicación web full-stack en **Next.js** que utiliza la **API de Google Gemini** (`gemini-3.5-flash-lite` por defecto) para:
- **Identificar la planta** de la hoja
- **Detectar enfermedades específicas** restringidas a las **38 clases** de `classes.json` (dataset PlantVillage)
- Mostrar **causas, tratamiento y prevención** en español

> **Nota:** El proyecto ya **no utiliza** `best_model.pth`, PyTorch ni el servidor Python de `backend/`. Todo el análisis ocurre directamente desde las rutas de API de Next.js (`/api/predict` y `/api/health`) usando la API de Gemini.

## 🚀 Tecnologías Utilizadas

- **Framework Full-Stack**: Next.js 15.1.0 (App Router + Route Handlers)
- **IA / Visión**: Google Gemini API (`@google/genai` con salida estructurada JSON)
- **Librería UI**: React 19.0.0 + TypeScript 5
- **Estilos**: Tailwind CSS 3.4.1
- **Componentes UI**: Radix UI (Popover)
- **Animaciones**: Framer Motion
- **Iconos**: Lucide React

## 📋 Características

- ✅ **Solo API de Gemini**: Sin modelos pesados locales (`best_model.pth`) ni servidor Python
- ✅ **38 clases exactas**: Salida JSON estructurada restringida al `enum` de `classes.json`
- ✅ **API Key segura**: `GEMINI_API_KEY` se usa exclusivamente en el servidor de Next.js
- ✅ Interfaz de arrastrar y soltar para cargar imágenes (JPG, PNG, WEBP)
- ✅ Modo de cámara en tiempo real (captura automática controlada y captura manual)
- ✅ Visualización clara separando planta, enfermedad y nivel de confianza
- ✅ Popover con detalles de causas, tratamiento y prevención
- ✅ Historial local en el navegador con carrusel 3D (`localStorage`)
- ✅ Diseño responsive y soporte para modo oscuro

## 🛠️ Instalación y Configuración

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar la API Key de Gemini

Obtén tu clave en [Google AI Studio](https://aistudio.google.com/apikey) y crea un archivo `.env.local` en la raíz del proyecto (puedes copiar `.env.local.example`):

```env
GEMINI_API_KEY=tu_api_key_de_gemini_aqui
GEMINI_MODEL=gemini-3.5-flash-lite
```

### 3. Iniciar la aplicación

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador. (En Windows también puedes ejecutar `start-dev.bat`).

## 📡 Endpoints de la API (Next.js)

### `GET /api/health`
Verifica que `GEMINI_API_KEY` esté configurada en el servidor y devuelve el modelo activo (`200` si está lista, `503` si falta la clave).

### `POST /api/predict`
Recibe una imagen y devuelve la clasificación en una de las 38 clases de `classes.json`.

**Request:**
- `Content-Type: multipart/form-data`
- Campo `file`: imagen (JPG, PNG, WEBP, máx. 10 MB)

**Response:**
```json
{
  "prediction": "Tomato___Early_blight",
  "confidence": 0.91,
  "all_results": [
    {"label": "Tomato___Early_blight", "score": 0.91},
    {"label": "Tomato___Late_blight", "score": 0.05}
  ]
}
```

## ☁️ Despliegue en Vercel

Como ya no existe un backend Python separado, solo necesitas desplegar el proyecto en Vercel y agregar la variable de entorno:

- `GEMINI_API_KEY`: tu clave de Google Gemini
- `GEMINI_MODEL` *(opcional)*: `gemini-3.5-flash-lite`

## 📦 Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm start` - Inicia el servidor de producción
- `npm run lint` - Ejecuta el linter

## 📄 Licencia

Este proyecto es parte de Green A-Eye.
