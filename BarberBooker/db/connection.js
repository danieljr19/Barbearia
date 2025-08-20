const { Pool } = require('pg');
const { createTables } = require('./schema');

class Database {
    constructor() {
        // Database configuration
        this.pool = new Pool({
            connectionString: process.env.DATABASE_URL,
            ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
            max: 20,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 2000,
        });

        // Handle connection errors
        this.pool.on('error', (err) => {
            console.error('Unexpected error on idle client', err);
        });
    }

    async initialize() {
        try {
            console.log('Initializing database...');
            
            // Test connection
            const client = await this.pool.connect();
            console.log('Database connection established');
            
            // Create tables
            await client.query(createTables);
            console.log('Database tables created/verified');
            
            client.release();
        } catch (error) {
            console.error('Database initialization failed:', error);
            throw error;
        }
    }

    async query(text, params) {
        const start = Date.now();
        try {
            const res = await this.pool.query(text, params);
            const duration = Date.now() - start;
            console.log('Executed query', { text: text.substring(0, 50), duration, rows: res.rowCount });
            return res;
        } catch (error) {
            console.error('Query error:', { text, error: error.message });
            throw error;
        }
    }

    // Booking methods
    async createBooking(bookingData) {
        const { name, phone, service, date, time, notes, status } = bookingData;
        
        const query = `
            INSERT INTO bookings (name, phone, service, date, time, notes, status)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `;
        
        const values = [name, phone, service, date, time, notes, status || 'pending'];
        const result = await this.query(query, values);
        return result.rows[0];
    }

    async getBookingByDateTime(date, time) {
        const query = `
            SELECT * FROM bookings 
            WHERE date = $1 AND time = $2 AND status != 'canceled'
            LIMIT 1
        `;
        
        const result = await this.query(query, [date, time]);
        return result.rows[0];
    }

    async getAllBookings() {
        const query = `
            SELECT * FROM bookings 
            ORDER BY date DESC, time DESC
        `;
        
        const result = await this.query(query);
        return result.rows;
    }

    async getBookingById(id) {
        const query = `
            SELECT * FROM bookings 
            WHERE id = $1
        `;
        
        const result = await this.query(query, [id]);
        return result.rows[0];
    }

    async updateBookingStatus(id, status) {
        const query = `
            UPDATE bookings 
            SET status = $1, updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `;
        
        const result = await this.query(query, [status, id]);
        return result.rows[0];
    }

    async getBookingsByStatus(status) {
        const query = `
            SELECT * FROM bookings 
            WHERE status = $1
            ORDER BY date ASC, time ASC
        `;
        
        const result = await this.query(query, [status]);
        return result.rows;
    }

    async getBookingsByDateRange(startDate, endDate) {
        const query = `
            SELECT * FROM bookings 
            WHERE date >= $1 AND date <= $2
            ORDER BY date ASC, time ASC
        `;
        
        const result = await this.query(query, [startDate, endDate]);
        return result.rows;
    }

    async deleteBooking(id) {
        const query = `
            DELETE FROM bookings 
            WHERE id = $1
            RETURNING *
        `;
        
        const result = await this.query(query, [id]);
        return result.rows[0];
    }

    // Utility methods
    async getStats() {
        const query = `
            SELECT 
                COUNT(*) as total,
                COUNT(*) FILTER (WHERE status = 'pending') as pending,
                COUNT(*) FILTER (WHERE status = 'confirmed') as confirmed,
                COUNT(*) FILTER (WHERE status = 'canceled') as canceled
            FROM bookings
        `;
        
        const result = await this.query(query);
        return result.rows[0];
    }

    async close() {
        await this.pool.end();
        console.log('Database connection pool closed');
    }
}

// Create and export database instance
const db = new Database();

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('Received SIGINT, closing database connection...');
    await db.close();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('Received SIGTERM, closing database connection...');
    await db.close();
    process.exit(0);
});

module.exports = db;
