import { motion } from "framer-motion";

export default function WelcomePanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="text-center text-white"
    >
      <h2 className="text-3xl font-bold text-blue-200 mb-4">
        ¡Bienvenido al Panel Docente!
      </h2>
      <p className="text-gray-300 text-lg mb-6 leading-relaxed">
        Aquí podrás gestionar tus secciones, crear y editar grupos de alumnos,
        registrar visitas y revisar reportes de cada sección. 
      </p>

      <ul className="text-left max-w-md mx-auto text-gray-300 list-disc list-inside space-y-2">
        <li>Revisar evidencias de tus alumnos y dejar comentarios.</li>
        <li>Crear visitas y registrar ubicaciones o geocercas.</li>
        <li>Administrar secciones y asignar alumnos a grupos.</li>
        <li>Visualizar reportes y estadísticas de cada sección.</li>
      </ul>

      <p className="mt-6 text-gray-400 italic">
        Usa los botones de arriba para comenzar.
      </p>
    </motion.div>
  );
}
