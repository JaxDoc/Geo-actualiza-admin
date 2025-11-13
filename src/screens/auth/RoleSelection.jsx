// src/screens/auth/RoleSelection.jsx
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import AppIcon from '../../assets/logo.jpg';

export default function RoleSelection() {
    const navigate = useNavigate();

    const cardVariants = {
        initial: { opacity: 0, x: 100, scale: 0.9 },
        in: { opacity: 1, x: 0, scale: 1 },
        out: { opacity: 0, x: -100, scale: 0.9 },
    };

    const cardTransition = {
        type: 'spring',
        stiffness: 120,
        damping: 15,
        mass: 1,
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-black p-4">
        <motion.div
            className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl w-full max-w-md p-10 text-center border border-white/20"
            initial="initial"
            animate="in"
            exit="out"
            variants={cardVariants}
            transition={cardTransition}
        >
            <img
            src={AppIcon}
            alt="Logo de GeoInsight"
            className="w-28 h-28 mx-auto mb-6 rounded-2xl border-4 border-white/60 shadow-2xl object-cover bg-white/10 backdrop-blur-sm"
            />

            <h1 className="text-4xl font-extrabold text-white mb-2 drop-shadow-lg">
            Bienvenido a GeoInsight
            </h1>
            <p className="text-[#a0c4ff] mb-10 text-lg font-medium">
            ¿Quién eres?
            </p>

            <div className="flex gap-6 justify-center">
            {/* DOCENTE */}
            <motion.button
                whileHover={{
                scale: 1.08,
                boxShadow: '0px 0px 25px rgba(53, 92, 125, 0.8)',
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/login/docente')}
                className="w-36 py-3 bg-gradient-to-r from-[#355c7d] to-[#2c3e50] text-white rounded-xl font-semibold shadow-md hover:shadow-lg hover:from-[#2c3e50] hover:to-[#355c7d] transition-all duration-300"
            >
                Docente
            </motion.button>

            {/* ESTUDIANTE */}
            <motion.button
                whileHover={{
                scale: 1.08,
                boxShadow: '0px 0px 25px rgba(0,191,255,0.8)',
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/login/estudiante')}
                className="w-36 py-3 bg-gradient-to-r from-blue-700 to-cyan-500 text-white rounded-xl font-semibold shadow-md hover:shadow-lg hover:from-cyan-500 hover:to-blue-700 transition-all duration-300"
            >
                Estudiante
            </motion.button>
            </div>
        </motion.div>
        </div>
    );
}
