# 🔄 Pipeline de Funcionamiento - Green A-Eye

## Transparencia Total: Cómo Funciona Nuestra Aplicación

Este documento explica de manera clara y transparente cómo funciona Green A-Eye, desde que subes una imagen hasta que recibes el resultado.

---

## 📥 **FASE 1: ENTRADA (Input)**

### ¿Qué puedes enviar?
- **Imagen de una hoja de planta** en formato:
  - JPG / JPEG
  - PNG
  - WEBP

### ¿Cómo puedes enviarla?
1. **Arrastrar y soltar** la imagen en la zona designada
2. **Hacer clic** para seleccionar un archivo desde tu dispositivo
3. **Captura en tiempo real** usando la cámara de tu dispositivo

### Validación Inicial
- ✅ Verificamos que el archivo sea realmente una imagen
- ✅ Validamos el formato (solo aceptamos imágenes)
- ✅ Creamos una vista previa para que veas lo que se analizará

---

## ⚙️ **FASE 2: PROCESO (Processing)**

### Paso 1: Envío al Servidor
```
Tu Navegador → Backend API (FastAPI)
```
- La imagen se envía como **FormData** (multipart/form-data)
- Se realiza una petición **POST** al endpoint `/predict`
- La comunicación es segura y directa

### Paso 2: Recepción y Validación en el Backend
- El servidor recibe los **bytes de la imagen**
- Verifica que sea un archivo de imagen válido
- Prepara la imagen para el procesamiento

### Paso 3: Preprocesamiento de la Imagen
La imagen se transforma para que el modelo de IA pueda analizarla:

1. **Redimensionamiento**: La imagen se ajusta a 256x256 píxeles
2. **Recorte central**: Se toma un recorte de 224x224 píxeles del centro
3. **Normalización**: Se ajustan los valores de color según estándares de ImageNet
   - Media: [0.485, 0.456, 0.406]
   - Desviación estándar: [0.229, 0.224, 0.225]
4. **Conversión a tensor**: Se convierte a un formato numérico que el modelo puede procesar

### Paso 4: Modelo de Inteligencia Artificial
Utilizamos un modelo **ResNet-50** entrenado específicamente para este propósito:

- **Arquitectura**: ResNet-50 (Red Neuronal Residual de 50 capas)
- **Entrenamiento**: Entrenado con miles de imágenes de hojas de plantas
- **Clases**: Puede identificar **38 clases diferentes** (plantas y enfermedades)

**¿Qué hace el modelo?**
1. Analiza los patrones visuales de la imagen
2. Compara con patrones aprendidos durante el entrenamiento
3. Genera probabilidades para cada una de las 38 clases posibles
4. Identifica la clase más probable y calcula su nivel de confianza

### Paso 5: Post-procesamiento
- Se aplica **softmax** para convertir las salidas en probabilidades (0-1)
- Se seleccionan las **top 5 predicciones** más probables
- Se formatea la respuesta en JSON

---

## 📤 **FASE 3: SALIDA (Output)**

### Respuesta del Servidor
El backend devuelve un objeto JSON con esta estructura:

```json
{
  "prediction": "Tomato___Early_blight",
  "confidence": 0.95,
  "all_results": [
    {
      "label": "Tomato___Early_blight",
      "score": 0.95
    },
    {
      "label": "Tomato___Late_blight",
      "score": 0.03
    },
    // ... hasta 5 resultados
  ]
}
```

### Procesamiento en el Frontend

1. **Parseo de la Etiqueta**
   - La etiqueta se divide en dos partes: `Planta___Enfermedad`
   - Ejemplo: `Tomato___Early_blight` → Planta: "Tomate", Enfermedad: "Tizón Temprano"

2. **Traducción al Español**
   - Las etiquetas técnicas se traducen a español legible
   - Se aplican traducciones para plantas y enfermedades

3. **Visualización de Resultados**
   - **Planta identificada**: Nombre de la planta detectada
   - **Estado/Enfermedad**: Estado de salud o enfermedad detectada
   - **Nivel de confianza**: Porcentaje de certeza (0-100%)
   - **Barra de progreso visual**: Representación gráfica de la confianza

4. **Información Adicional**
   - **Causas**: ¿Qué provoca esta enfermedad?
   - **Tratamiento**: ¿Cómo tratarla?
   - **Prevención**: ¿Cómo prevenirla?

5. **Historial**
   - La predicción se guarda automáticamente en tu historial local
   - Puedes revisar hasta 50 predicciones anteriores
   - Los datos se almacenan solo en tu navegador (privacidad garantizada)

---

## 🔒 **Privacidad y Seguridad**

### ¿Qué hacemos con tu imagen?
- ✅ **No almacenamos** tu imagen en nuestros servidores
- ✅ **No compartimos** tu imagen con terceros
- ✅ La imagen se procesa y se descarta inmediatamente
- ✅ Solo se guarda en tu navegador (historial local)

### ¿Qué datos se envían?
- Solo los **bytes de la imagen** (sin metadatos personales)
- **Ninguna información personal** se transmite

### ¿Dónde se procesa?
- El procesamiento se realiza en el servidor backend
- El modelo de IA se ejecuta en el servidor (no en tu dispositivo)
- Los resultados se envían de vuelta a tu navegador

---

## ⏱️ **Tiempos Estimados**

- **Carga de imagen**: Instantáneo (depende de tu conexión)
- **Preprocesamiento**: < 100ms
- **Predicción del modelo**: 200-500ms (depende del servidor)
- **Total**: Generalmente menos de 1 segundo

---

## 🎯 **Limitaciones y Consideraciones**

### ¿Qué puede identificar el modelo?
- ✅ **38 clases específicas** de plantas y enfermedades
- ✅ Plantas: Manzana, Tomate, Papa, Maíz, Uva, etc.
- ✅ Estados: Saludable o enfermedades específicas

### ¿Qué NO puede hacer?
- ❌ Identificar plantas fuera de las 38 clases entrenadas
- ❌ Diagnosticar con 100% de certeza (siempre consulta un experto)
- ❌ Reemplazar el diagnóstico profesional en casos críticos

### Recomendaciones
- 📸 Usa imágenes **claras y bien iluminadas**
- 🎯 Enfoca en la **hoja completa** o área afectada
- 🔍 Evita imágenes **borrosas o muy oscuras**
- 📏 Mejor si la hoja ocupa la **mayor parte de la imagen**

---

## 🔬 **Detalles Técnicos para Usuarios Avanzados**

### Modelo de IA
- **Arquitectura**: ResNet-50 (Transfer Learning)
- **Framework**: PyTorch 2.0+
- **Entrenamiento**: Dataset aumentado con miles de imágenes
- **Precisión**: Alta precisión en las clases entrenadas

### Stack Tecnológico
- **Frontend**: Next.js 15, React 19, TypeScript
- **Backend**: FastAPI (Python)
- **IA/ML**: PyTorch, torchvision
- **Comunicación**: REST API (HTTP/HTTPS)

### Transformaciones Aplicadas
```
Imagen Original → Resize(256x256) → CenterCrop(224x224) 
→ ToTensor() → Normalize(ImageNet stats) → Modelo ResNet-50
```

### 📊 Cálculo del Score de Confianza
Para una explicación técnica detallada de cómo se calcula el score de confianza (el porcentaje que ves en los resultados), consulta:
- **[CALCULO_CONFIANZA.md](./CALCULO_CONFIANZA.md)**: Explicación completa del proceso de Softmax, logits y probabilidades

---

## 📊 **Flujo Visual Simplificado**

```
┌─────────────────┐
│  Usuario sube   │
│     imagen      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Validación     │
│  Frontend       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Envío HTTP     │
│  POST /predict  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Backend recibe │
│  y valida       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Preprocesamiento│
│  (Resize, Crop,  │
│   Normalize)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Modelo ResNet-50│
│  Predicción     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Post-proceso   │
│  (Softmax, Top5)│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Respuesta JSON │
│  al Frontend    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Visualización  │
│  de Resultados  │
└─────────────────┘
```

---

## ❓ **Preguntas Frecuentes**

### ¿Mis imágenes se almacenan en algún servidor?
**No.** Las imágenes se procesan y se descartan inmediatamente. Solo se guardan localmente en tu navegador si activas el historial.

### ¿Puedo usar la aplicación sin conexión a internet?
**No.** El procesamiento requiere el servidor backend que ejecuta el modelo de IA.

### ¿Qué tan preciso es el modelo?
El modelo tiene alta precisión en las 38 clases para las que fue entrenado. Sin embargo, siempre recomendamos consultar con un experto para diagnósticos críticos.

### ¿Puedo ver el código fuente?
Sí, este es un proyecto de código abierto. Puedes revisar cómo funciona internamente.

### ¿Qué pasa si el modelo no está seguro?
El nivel de confianza te indica qué tan seguro está el modelo. Si la confianza es baja (<70%), considera tomar otra foto o consultar un experto.

---

## 📝 **Nota Final**

Green A-Eye es una herramienta de **asistencia** para la identificación de enfermedades en plantas. No reemplaza el diagnóstico profesional de un agrónomo o fitopatólogo. Siempre consulta con expertos para decisiones importantes sobre el tratamiento de tus cultivos.

---

**Última actualización**: 2024
**Versión del modelo**: ResNet-50 entrenado con 38 clases
**Versión de la API**: 1.0.0

