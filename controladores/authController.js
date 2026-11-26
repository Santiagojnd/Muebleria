const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Administrador, Cliente } = require('../modelos');
const { JWT_SECRET } = require('../middlewares/verificarToken');

// POST /auth/login-admin
const loginAdmin = async (req, res) => {
  try {
    const { correo, password } = req.body;

    const admin = await Administrador.findOne({ where: { correo } });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Correo o contraseña incorrectos'
      });
    }

    if (!admin.activo) {
      return res.status(403).json({
        success: false,
        message: 'Esta cuenta de administrador está desactivada'
      });
    }

    // Verificar contraseña encriptada (o migrar si aún está en texto plano de prueba)
    let passwordValida = false;
    const esHashBcrypt = admin.password.startsWith('$2a$') || admin.password.startsWith('$2b$');

    if (esHashBcrypt) {
      passwordValida = await bcrypt.compare(password, admin.password);
    } else if (admin.password === password) {
      passwordValida = true;
      const salt = await bcrypt.genSalt(10);
      admin.password = await bcrypt.hash(password, salt);
      await admin.save();
    }

    if (!passwordValida) {
      return res.status(401).json({
        success: false,
        message: 'Correo o contraseña incorrectos'
      });
    }

    const payload = {
      id: admin.id,
      nombre: admin.nombre,
      correo: admin.correo,
      rol: 'admin'
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

    return res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      data: {
        token,
        usuario: payload
      }
    });
  } catch (error) {
    console.error('Error en loginAdmin:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno al iniciar sesión'
    });
  }
};

// POST /auth/registro-cliente
const registroCliente = async (req, res) => {
  try {
    const { nombre, telefono, correo, password } = req.body;

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    let cliente = await Cliente.findOne({ where: { correo } });

    if (cliente) {
      // Si ya tenía contraseña registrada, no permitir duplicado
      if (cliente.password) {
        return res.status(400).json({
          success: false,
          message: 'Ya existe una cuenta registrada con este correo'
        });
      }

      // Si el administrador lo había dado de alta sin contraseña, activamos su acceso web
      cliente.nombre = nombre || cliente.nombre;
      cliente.telefono = telefono || cliente.telefono;
      cliente.password = passwordHash;
      cliente.activo = true;
      await cliente.save();
    } else {
      cliente = await Cliente.create({
        nombre,
        telefono: telefono || null,
        correo,
        password: passwordHash,
        activo: true
      });
    }

    const payload = {
      id: cliente.id,
      nombre: cliente.nombre,
      correo: cliente.correo,
      rol: 'cliente'
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });

    return res.status(201).json({
      success: true,
      message: 'Cuenta de cliente creada correctamente',
      data: {
        token,
        usuario: payload
      }
    });
  } catch (error) {
    console.error('Error en registroCliente:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno al registrar el cliente'
    });
  }
};

// POST /auth/login-cliente
const loginCliente = async (req, res) => {
  try {
    const { correo, password } = req.body;

    const cliente = await Cliente.findOne({ where: { correo } });

    if (!cliente || !cliente.password) {
      return res.status(401).json({
        success: false,
        message: 'Correo o contraseña incorrectos'
      });
    }

    if (!cliente.activo) {
      return res.status(403).json({
        success: false,
        message: 'Esta cuenta de cliente está desactivada'
      });
    }

    const passwordValida = await bcrypt.compare(password, cliente.password);

    if (!passwordValida) {
      return res.status(401).json({
        success: false,
        message: 'Correo o contraseña incorrectos'
      });
    }

    const payload = {
      id: cliente.id,
      nombre: cliente.nombre,
      correo: cliente.correo,
      rol: 'cliente'
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });

    return res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      data: {
        token,
        usuario: payload
      }
    });
  } catch (error) {
    console.error('Error en loginCliente:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno al iniciar sesión'
    });
  }
};

// GET /auth/perfil
const obtenerPerfil = async (req, res) => {
  try {
    const { id, rol } = req.usuario;

    if (rol === 'admin') {
      const admin = await Administrador.findByPk(id, {
        attributes: ['id', 'nombre', 'correo', 'activo']
      });
      if (!admin) {
        return res.status(404).json({ success: false, message: 'Administrador no encontrado' });
      }
      return res.json({ success: true, data: { ...admin.toJSON(), rol: 'admin' } });
    }

    const cliente = await Cliente.findByPk(id, {
      attributes: ['id', 'nombre', 'telefono', 'correo', 'activo']
    });
    if (!cliente) {
      return res.status(404).json({ success: false, message: 'Cliente no encontrado' });
    }
    return res.json({ success: true, data: { ...cliente.toJSON(), rol: 'cliente' } });
  } catch (error) {
    console.error('Error en obtenerPerfil:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener perfil'
    });
  }
};

module.exports = {
  loginAdmin,
  registroCliente,
  loginCliente,
  obtenerPerfil
};