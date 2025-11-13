import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { login, getCurrentUser } from '../../api/authApi';
import AppIcon from '../../assets/logo.jpg';

export default function LoginScreen() {
  const { role } = useParams();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const cardVariants = {
    hidden: { opacity: 0, x: 100, scale: 0.95 },
    visible: { opacity: 1, x: 0, scale: 1 }
  };

  const cardTransition = { type: 'spring', stiffness: 100, damping: 15 };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username && !password) {
      setError('Debes ingresar tu usuario y contraseña');
      return;
    } else if (!username) {
      setError('Debes ingresar tu usuario');
      return;
    } else if (!password) {
      setError('Debes ingresar tu contraseña');
      return;
    }

    setLoading(true);

    try {
      const result = await login(username, password);

      if (!result.success) {
        setError(result.error);
        return;
      }

      // 🔹 Guardar token en localStorage
      localStorage.setItem('access_token', result.token);

      const user = await getCurrentUser();

      if (!user.roles || user.roles.length === 0) {
        setError('No se pudo obtener el rol del usuario.');
        return;
      }

      // 🔹 Guardar usuario en localStorage
      localStorage.setItem('user', JSON.stringify(user));

      // 🔹 Redirigir según rol
      if (user.roles.includes('vcm')) {
        navigate('/vcm-dashboard');
      } else if (user.roles.includes('docente')) {
        navigate('/teacher-dashboard');
      } else {
        navigate('/sections-screen');
      }
    } catch (err) {
      setError(err?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-black p-4">
      <motion.div
        className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl w-full max-w-md p-10 border border-white/20 text-center"
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        transition={cardTransition}
      >
        <img
          src={AppIcon}
          alt="Logo de la app"
          className="w-24 h-24 mx-auto mb-5 rounded-2xl border-4 border-white/70 shadow-xl object-cover hover:scale-105 transition-transform duration-300"
        />

        <h1 className="text-4xl font-extrabold text-white mb-2 drop-shadow-lg">
          {role === 'docente' ? 'Login Docente' : 'Login Estudiante'}
        </h1>
        <p className="text-[#a0c4ff] mb-8 text-lg font-medium">
          Ingresa tus credenciales para continuar
        </p>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-3">
            <input
              type="text"
              placeholder={role === 'docente' ? 'Usuario Docente' : 'Usuario Estudiante'}
              className="px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-[#355c7d] transition"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              type="password"
              placeholder="Contraseña"
              className="px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-[#355c7d] transition"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2 mt-3 mb-3">
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.05, boxShadow: '0px 0px 20px rgba(53,92,125,0.6)' }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-blue-700 to-cyan-500 text-white py-2 text-sm rounded-lg font-semibold shadow-md hover:shadow-lg hover:from-cyan-500 hover:to-blue-700 transition-all duration-300"
            >
              {loading ? 'Entrando...' : 'Ingresar'}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/')}
              disabled={loading}
              className="bg-white/20 hover:bg-white/30 text-white py-2 text-sm rounded-lg border border-white/30 font-semibold transition-all duration-300"
            >
              ← Volver
            </motion.button>
          </div>
        </form>

        <p className="text-center text-[#a0c4ff] text-sm mt-5">
          ¿Aún no tienes una cuenta?{' '}
          <span
            onClick={() => navigate('/register')}
            className="font-semibold text-white hover:underline cursor-pointer"
          >
            Crea una con tu correo institucional de Inacap
          </span>
        </p>
      </motion.div>
    </div>
  );
}
