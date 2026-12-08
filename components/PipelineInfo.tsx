"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Info, X, ChevronRight, Upload, Cpu, Brain, BarChart3, Eye, Lock, Clock, CheckCircle2 } from "lucide-react";
import * as Popover from "@radix-ui/react-popover";

interface PipelineStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  details: string[];
  duration?: string;
}

const pipelineSteps: PipelineStep[] = [
  {
    id: "input",
    title: "Entrada",
    description: "Subes una imagen de una hoja de planta",
    icon: <Upload className="w-6 h-6" />,
    details: [
      "Formatos aceptados: JPG, PNG, WEBP",
      "Puedes arrastrar y soltar o seleccionar un archivo",
      "También puedes usar la cámara en tiempo real",
      "Validación automática del formato"
    ],
    duration: "Instantáneo"
  },
  {
    id: "preprocess",
    title: "Preparación Segura",
    description: "El servidor Next.js valida y prepara la imagen",
    icon: <Cpu className="w-6 h-6" />,
    details: [
      "Validación del tipo MIME (JPG, PNG, WEBP) y tamaño máximo (10 MB)",
      "Codificación segura en memoria dentro del Route Handler (/api/predict)",
      "La API Key de Gemini permanece protegida en el servidor",
      "Sin guardado en disco ni base de datos"
    ],
    duration: "< 100ms"
  },
  {
    id: "ai",
    title: "Análisis con Gemini Vision",
    description: "La API de Google Gemini analiza la imagen",
    icon: <Brain className="w-6 h-6" />,
    details: [
      "Modelo multimodal de Google Gemini (por defecto gemini-2.5-flash)",
      "Analiza forma de la hoja, nervaduras, manchas y síntomas visuales",
      "Clasifica estrictamente dentro de las 38 clases de classes.json",
      "Usa salida JSON estructurada con esquema validado"
    ],
    duration: "1-3 s"
  },
  {
    id: "postprocess",
    title: "Validación y Formateo",
    description: "Se verifican y ordenan las predicciones",
    icon: <BarChart3 className="w-6 h-6" />,
    details: [
      "Verificación estricta contra las 38 clases válidas",
      "Normalización de niveles de confianza (0-1)",
      "Ordenamiento de las top 5 predicciones",
      "Traducción y cruce con la base de cuidados en español"
    ],
    duration: "< 50ms"
  },
  {
    id: "output",
    title: "Salida",
    description: "Recibes el resultado con toda la información",
    icon: <Eye className="w-6 h-6" />,
    details: [
      "Planta identificada",
      "Estado/Enfermedad detectada",
      "Nivel de confianza (0-100%)",
      "Información sobre causas, tratamiento y prevención",
      "Guardado automático en historial local"
    ],
    duration: "Instantáneo"
  }
];

export default function PipelineInfo() {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  return (
    <>
      {/* Botón para abrir el pipeline */}
      <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
        <Popover.Trigger asChild>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 p-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full shadow-2xl hover:shadow-blue-500/50 transition-all flex items-center gap-2 group"
            aria-label="Ver cómo funciona"
          >
            <Info className="w-5 h-5" />
            <span className="hidden sm:inline font-medium">¿Cómo funciona?</span>
          </motion.button>
        </Popover.Trigger>
        
        <Popover.Portal>
          <Popover.Content
            className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border-2 border-gray-200 dark:border-gray-700 p-6 w-[95vw] max-w-4xl max-h-[90vh] overflow-y-auto z-50"
            sideOffset={10}
            align="end"
          >
            <div className="space-y-6">
              {/* Encabezado */}
              <div className="flex items-center justify-between border-b-2 border-gray-200 dark:border-gray-700 pb-4">
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                    🔄 Pipeline de Funcionamiento
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Transparencia total: cómo procesamos tu imagen
                  </p>
                </div>
                <Popover.Close asChild>
                  <button className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </Popover.Close>
              </div>

              {/* Pasos del pipeline */}
              <div className="space-y-4">
                {pipelineSteps.map((step, index) => (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative"
                  >
                    {/* Línea conectora */}
                    {index < pipelineSteps.length - 1 && (
                      <div className="absolute left-6 top-16 w-0.5 h-full bg-gradient-to-b from-green-400 to-blue-400 opacity-30" />
                    )}
                    
                    <motion.div
                      className={`
                        relative bg-gradient-to-r from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 
                        rounded-xl p-4 border-2 transition-all cursor-pointer
                        ${expandedStep === step.id 
                          ? "border-green-500 dark:border-green-400 shadow-lg" 
                          : "border-gray-200 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-600"
                        }
                      `}
                      onClick={() => setExpandedStep(expandedStep === step.id ? null : step.id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-start gap-4">
                        {/* Icono */}
                        <div className={`
                          p-3 rounded-full transition-colors
                          ${expandedStep === step.id
                            ? "bg-gradient-to-r from-green-500 to-blue-500 text-white"
                            : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                          }
                        `}>
                          {step.icon}
                        </div>
                        
                        {/* Contenido */}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100">
                                {step.title}
                              </h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {step.description}
                              </p>
                            </div>
                            {step.duration && (
                              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                <Clock className="w-3 h-3" />
                                {step.duration}
                              </div>
                            )}
                          </div>
                          
                          {/* Detalles expandibles */}
                          <AnimatePresence>
                            {expandedStep === step.id && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                              >
                                <ul className="mt-3 space-y-2 pl-2">
                                  {step.details.map((detail, idx) => (
                                    <motion.li
                                      key={idx}
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ delay: idx * 0.05 }}
                                      className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300"
                                    >
                                      <ChevronRight className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                      <span>{detail}</span>
                                    </motion.li>
                                  ))}
                                </ul>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                ))}
              </div>

              {/* Información adicional */}
              <div className="grid md:grid-cols-2 gap-4 mt-6 pt-6 border-t-2 border-gray-200 dark:border-gray-700">
                {/* Privacidad */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Lock className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <h4 className="font-bold text-green-800 dark:text-green-300">Privacidad</h4>
                  </div>
                  <ul className="text-sm text-green-700 dark:text-green-400 space-y-1">
                    <li>✅ No almacenamos tus imágenes en servidor</li>
                    <li>✅ Comunicación directa y cifrada con Gemini API</li>
                    <li>✅ API Key protegida en el servidor (nunca en el cliente)</li>
                    <li>✅ Historial guardado solo en tu navegador</li>
                  </ul>
                </motion.div>

                {/* Tiempo total */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <h4 className="font-bold text-blue-800 dark:text-blue-300">Tiempo Total</h4>
                  </div>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-400 mb-1">
                    ~ 1 - 3 segundos
                  </p>
                  <p className="text-sm text-blue-600 dark:text-blue-500">
                    Desde que subes la imagen hasta recibir el resultado
                  </p>
                </motion.div>
              </div>

              {/* Nota final */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800"
              >
                <p className="text-sm text-yellow-800 dark:text-yellow-300">
                  <strong>Nota importante:</strong> Green A-Eye es una herramienta de asistencia. 
                  No reemplaza el diagnóstico profesional. Siempre consulta con un experto para 
                  decisiones críticas sobre el tratamiento de tus cultivos.
                </p>
              </motion.div>

              {/* Enlaces a documentación */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-center pt-4 border-t-2 border-gray-200 dark:border-gray-700 space-y-2"
              >
                <a
                  href="/PIPELINE_FUNCIONAMIENTO.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  📄 Ver documentación completa del pipeline
                </a>
                <a
                  href="/CALCULO_CONFIANZA.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-sm text-purple-600 dark:text-purple-400 hover:underline"
                >
                  📊 ¿Cómo se calcula el score de confianza?
                </a>
              </motion.div>
            </div>
            
            <Popover.Arrow className="fill-white dark:fill-gray-900" />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </>
  );
}

