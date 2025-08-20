const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const session = require('express-session');
const path = require('path');
const db = require('./db/connection');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration
app.use(cors({
    origin: process.env.NODE_ENV === 'production' 
        ? ['https://js-sunshine-7302bf.netlify.app', 'https://your-netlify-domain.netlify.app']
        : ['http://localhost:5000', 'http://127.0.0.1:5000'],
    credentials: true,
    optionsSuccessStatus: 200
}));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'nando-corte-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Serve static files
app.use(express.static(path.join(__dirname)));

// Initialize database
async function initializeDatabase() {
    try {
        await db.initialize();
        console.log('Database initialized successfully');
    } catch (error) {
        console.error('Database initialization error:', error);
        process.exit(1);
    }
}

// Middleware to check admin authentication
const requireAuth = (req, res, next) => {
    if (!req.session.adminId) {
        return res.status(401).json({ message: 'Authentication required' });
    }
    next();
};

// Routes

// Public booking route
app.post('/api/bookings', async (req, res) => {
    try {
        const { name, phone, service, date, time, notes } = req.body;

        // Validation
        if (!name || !phone || !service || !date || !time) {
            return res.status(400).json({ 
                message: 'Nome, telefone, serviço, data e horário são obrigatórios' 
            });
        }

        // Check if the date is not in the past
        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate <= today) {
            return res.status(400).json({ 
                message: 'Data deve ser futura' 
            });
        }

        // Check if it's not Sunday
        if (selectedDate.getDay() === 0) {
            return res.status(400).json({ 
                message: 'Não atendemos aos domingos' 
            });
        }

        // Check for existing booking at the same date and time
        const existingBooking = await db.getBookingByDateTime(date, time);
        if (existingBooking) {
            return res.status(400).json({ 
                message: 'Horário já está ocupado. Escolha outro horário.' 
            });
        }

        // Create booking
        const booking = await db.createBooking({
            name: name.trim(),
            phone: phone.trim(),
            service,
            date,
            time,
            notes: notes ? notes.trim() : null,
            status: 'pending'
        });

        res.status(201).json({
            message: 'Agendamento criado com sucesso',
            booking: {
                id: booking.id,
                name: booking.name,
                date: booking.date,
                time: booking.time,
                service: booking.service
            }
        });

    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({ 
            message: 'Erro interno do servidor' 
        });
    }
});

// Admin login
app.post('/api/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ 
                message: 'Usuário e senha são obrigatórios' 
            });
        }

        // Check credentials (hardcoded as requested)
        if (username !== 'NandoCorte' || password !== 'Nando.Cortegrau') {
            return res.status(401).json({ 
                message: 'Credenciais inválidas' 
            });
        }

        // Set session
        req.session.adminId = 1;
        req.session.adminUsername = username;

        res.json({
            message: 'Login realizado com sucesso',
            user: {
                id: 1,
                username: username
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            message: 'Erro interno do servidor' 
        });
    }
});

// Admin logout
app.post('/api/admin/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
            return res.status(500).json({ 
                message: 'Erro ao fazer logout' 
            });
        }
        res.clearCookie('connect.sid');
        res.json({ message: 'Logout realizado com sucesso' });
    });
});

// Check admin authentication
app.get('/api/admin/check', requireAuth, (req, res) => {
    res.json({
        id: req.session.adminId,
        username: req.session.adminUsername
    });
});

// Get all bookings (admin only)
app.get('/api/admin/bookings', requireAuth, async (req, res) => {
    try {
        const bookings = await db.getAllBookings();
        res.json(bookings);
    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({ 
            message: 'Erro ao buscar agendamentos' 
        });
    }
});

// Update booking status (admin only)
app.put('/api/admin/bookings/:id/status', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status || !['pending', 'confirmed', 'canceled'].includes(status)) {
            return res.status(400).json({ 
                message: 'Status inválido' 
            });
        }

        const booking = await db.updateBookingStatus(parseInt(id), status);
        
        if (!booking) {
            return res.status(404).json({ 
                message: 'Agendamento não encontrado' 
            });
        }

        res.json({
            message: 'Status atualizado com sucesso',
            booking
        });

    } catch (error) {
        console.error('Update booking status error:', error);
        res.status(500).json({ 
            message: 'Erro ao atualizar status' 
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        service: 'Nando Corte API'
    });
});

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ 
        message: 'Erro interno do servidor' 
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        message: 'Endpoint not found' 
    });
});

// Start server
async function startServer() {
    await initializeDatabase();
    
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://0.0.0.0:${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
}

startServer().catch(console.error);

module.exports = app;
