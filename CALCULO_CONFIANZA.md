# 📊 Cálculo del Score de Confianza - Explicación Técnica

## ¿Qué es el Score de Confianza?

El **score de confianza** es un valor numérico entre **0 y 1** (o 0% y 100%) que indica qué tan seguro está el modelo de que su predicción es correcta. Un valor cercano a 1.0 (100%) significa alta confianza, mientras que un valor cercano a 0.0 (0%) indica baja confianza.

---

## 🔬 Proceso Técnico (Paso a Paso)

### **Paso 1: El Modelo Genera "Logits"**

Cuando la imagen pasa por el modelo ResNet-50, este genera un vector de **38 valores numéricos** (uno por cada clase posible). Estos valores se llaman **"logits"** y son números sin normalizar que pueden ser positivos o negativos.

```python
# Ejemplo de lo que genera el modelo (valores ficticios)
outputs = model(image_tensor)
# outputs = tensor([2.5, -1.2, 0.8, 5.3, -0.5, ..., 1.1])
#                ↑ 38 valores, uno por cada clase
```

**¿Qué significan estos valores?**
- Valores más altos = el modelo "piensa" que esa clase es más probable
- Valores más bajos o negativos = el modelo "piensa" que esa clase es menos probable

### **Paso 2: Aplicación de Softmax (Normalización a Probabilidades)**

Los logits no son probabilidades reales porque:
- Pueden ser negativos
- No suman 1
- No están en el rango 0-1

Por eso aplicamos la función **Softmax**, que convierte los logits en probabilidades válidas:

```python
probabilities = torch.nn.functional.softmax(outputs[0], dim=0)
```

**¿Qué hace Softmax?**
1. Toma todos los logits
2. Los convierte en valores entre 0 y 1
3. Hace que todos sumen exactamente 1.0
4. Los valores más altos se vuelven más cercanos a 1, los más bajos se acercan a 0

**Fórmula matemática de Softmax:**
```
probabilidad[i] = exp(logit[i]) / Σ(exp(logit[j])) para j = 0 a 37
```

**Ejemplo práctico:**
```
Logits originales:
  Clase 0 (Tomate sano):     2.5
  Clase 1 (Tizón temprano):  5.3  ← El más alto
  Clase 2 (Tizón tardío):    0.8
  ... (35 clases más)

Después de Softmax:
  Clase 0: 0.05  (5%)
  Clase 1: 0.95  (95%) ← Probabilidad más alta
  Clase 2: 0.01  (1%)
  ... (suman 1.0 en total)
```

### **Paso 3: Selección de las Top-K Predicciones**

Una vez que tenemos las probabilidades, seleccionamos las **5 predicciones más probables**:

```python
top_probs, top_indices = torch.topk(probabilities, k=5)
```

Esto nos da:
- `top_probs`: Las 5 probabilidades más altas
- `top_indices`: Los índices de las 5 clases correspondientes

**Ejemplo:**
```
Top 5 predicciones:
1. Tomato___Early_blight:    0.95 (95%)  ← Esta es la predicción principal
2. Tomato___Late_blight:     0.03 (3%)
3. Tomato___healthy:         0.01 (1%)
4. Potato___Early_blight:    0.005 (0.5%)
5. Tomato___Bacterial_spot:  0.005 (0.5%)
```

### **Paso 4: El Score de Confianza es la Probabilidad Más Alta**

El **score de confianza** que se muestra al usuario es simplemente la **probabilidad más alta** de todas:

```python
confidence = top_probs[0].item()  # El primer valor (el más alto)
```

En el ejemplo anterior, el score de confianza sería **0.95** o **95%**.

---

## 📝 Código Real (Simplificado)

Aquí está el código exacto que se ejecuta en `backend/predict.py`:

```python
# 1. La imagen pasa por el modelo ResNet-50
with torch.no_grad():  # No calcular gradientes (solo inferencia)
    outputs = _model(image_tensor)  # Genera 38 logits
    
# 2. Convertir logits a probabilidades con Softmax
probabilities = torch.nn.functional.softmax(outputs[0], dim=0)

# 3. Obtener las top 5 predicciones
top_probs, top_indices = torch.topk(probabilities, k=5)

# 4. El score de confianza es la probabilidad más alta
confidence = top_probs[0].item()  # Ejemplo: 0.95

# 5. Formatear la respuesta
return {
    "prediction": _classes[top_indices[0].item()],  # Clase más probable
    "confidence": confidence,  # 0.95 = 95%
    "all_results": [
        {"label": _classes[idx.item()], "score": prob.item()}
        for prob, idx in zip(top_probs, top_indices)
    ]
}
```

---

## 🎯 Interpretación del Score

### **Alta Confianza (0.90 - 1.0 o 90% - 100%)**
- ✅ El modelo está **muy seguro** de su predicción
- ✅ La imagen tiene características muy claras de esa clase
- ✅ Es muy probable que la predicción sea correcta

**Ejemplo:** `confidence: 0.95` significa que el modelo está 95% seguro de que es "Tomato___Early_blight"

### **Confianza Media (0.70 - 0.90 o 70% - 90%)**
- ⚠️ El modelo está **moderadamente seguro**
- ⚠️ La imagen podría tener características de múltiples clases
- ⚠️ La predicción es probablemente correcta, pero revisa las otras opciones

**Ejemplo:** `confidence: 0.75` significa 75% de certeza

### **Baja Confianza (< 0.70 o < 70%)**
- ⚠️ El modelo está **poco seguro**
- ⚠️ La imagen podría ser ambigua o no estar en el dataset de entrenamiento
- ⚠️ Considera tomar otra foto o consultar un experto

**Ejemplo:** `confidence: 0.45` significa solo 45% de certeza

---

## 🔍 ¿Por Qué Usamos Softmax?

### **Ventajas:**
1. **Normalización**: Garantiza que todas las probabilidades sumen 1.0
2. **Interpretabilidad**: Fácil de entender (0-1 o 0%-100%)
3. **Comparabilidad**: Permite comparar directamente entre clases
4. **Estándar en IA**: Es la función estándar para clasificación multiclase

### **Alternativas (que NO usamos):**
- **Sigmoid**: Solo para clasificación binaria (2 clases)
- **Logits directos**: No son interpretables (pueden ser negativos)
- **Normalización simple**: No captura la relación exponencial entre clases

---

## 📊 Visualización del Proceso

```
Imagen de entrada
    ↓
[Preprocesamiento: Resize, Crop, Normalize]
    ↓
Modelo ResNet-50 (38 capas profundas)
    ↓
Output: 38 logits (valores sin normalizar)
    ↓
Softmax (normalización exponencial)
    ↓
38 probabilidades (suman 1.0)
    ↓
Top-K Selection (top 5)
    ↓
Score de Confianza = Probabilidad más alta
    ↓
Resultado: {
  prediction: "Tomato___Early_blight",
  confidence: 0.95  ← Este es el score
}
```

---

## 🧮 Ejemplo Numérico Completo

Imaginemos que el modelo procesa una imagen de una hoja de tomate con tizón temprano:

### **1. Logits del Modelo (valores ficticios):**
```
Clase 0:  -2.1
Clase 1:   5.3  ← Más alto
Clase 2:   0.8
Clase 3:  -1.5
... (34 clases más)
```

### **2. Después de Softmax:**
```
Clase 0:  0.001  (0.1%)
Clase 1:  0.950  (95.0%)  ← Probabilidad más alta
Clase 2:  0.030  (3.0%)
Clase 3:  0.002  (0.2%)
... (suma total = 1.0)
```

### **3. Top 5 Predicciones:**
```
1. Tomato___Early_blight:    0.950 (95.0%)  ← Score de confianza
2. Tomato___Late_blight:     0.030 (3.0%)
3. Tomato___healthy:         0.010 (1.0%)
4. Potato___Early_blight:    0.005 (0.5%)
5. Tomato___Bacterial_spot:  0.005 (0.5%)
```

### **4. Resultado Final:**
```json
{
  "prediction": "Tomato___Early_blight",
  "confidence": 0.95,  // ← Este es el score de confianza
  "all_results": [
    {"label": "Tomato___Early_blight", "score": 0.95},
    {"label": "Tomato___Late_blight", "score": 0.03},
    // ...
  ]
}
```

---

## 🔬 Detalles Técnicos Avanzados

### **¿Por qué `torch.no_grad()`?**
- Durante la inferencia (predicción), no necesitamos calcular gradientes
- Esto hace que el proceso sea **más rápido** y use **menos memoria**
- Los gradientes solo se necesitan durante el entrenamiento

### **¿Por qué `unsqueeze(0)`?**
- El modelo espera un batch (lote) de imágenes
- `unsqueeze(0)` agrega una dimensión para simular un batch de tamaño 1
- Formato: `[1, 3, 224, 224]` = [batch_size, canales, altura, ancho]

### **¿Por qué `dim=0` en softmax?**
- Especifica sobre qué dimensión aplicar softmax
- `dim=0` significa aplicar sobre las 38 clases
- Garantiza que las 38 probabilidades sumen 1.0

---

## 📈 Factores que Afectan el Score de Confianza

### **Aumentan la Confianza:**
- ✅ Imagen clara y bien iluminada
- ✅ Hoja completa y centrada
- ✅ Características distintivas de la enfermedad
- ✅ La clase está bien representada en el dataset de entrenamiento

### **Disminuyen la Confianza:**
- ❌ Imagen borrosa o mal iluminada
- ❌ Múltiples hojas o fondo confuso
- ❌ Enfermedad en etapa temprana (pocos síntomas visibles)
- ❌ Planta/enfermedad no está en las 38 clases entrenadas
- ❌ Imagen con ruido o compresión excesiva

---

## 🎓 Resumen en 3 Puntos

1. **El modelo genera logits** (38 valores numéricos, uno por clase)
2. **Softmax convierte logits a probabilidades** (valores 0-1 que suman 1.0)
3. **El score de confianza es la probabilidad más alta** (la clase con mayor probabilidad)

---

## 📚 Referencias Técnicas

- **Softmax Function**: Función de activación estándar para clasificación multiclase
- **ResNet-50**: Arquitectura de red neuronal profunda con 50 capas
- **PyTorch**: Framework de deep learning usado para el modelo
- **Top-K Selection**: Algoritmo para obtener los K valores más altos

---

**Última actualización**: 2024  
**Ubicación del código**: `backend/predict.py`, función `predict_from_bytes()`





