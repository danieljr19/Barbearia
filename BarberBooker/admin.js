class AdminPanel {
    constructor() {
        this.baseURL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
            ? 'http://localhost:5000' 
            : 'https://your-backend-app.railway.app';
        
        this.currentUser = null;
        this.bookings = [];
        
        this.initializeAdmin();
    }

    initializeAdmin() {
        // Check if already authenticated
        this.checkAuth();
        
        // Initialize login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', this.handleLogin.bind(this));
        }

        // Initialize logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', this.handleLogout.bind(this));
        }

        // Initialize refresh button
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', this.loadBookings.bind(this));
        }

        // Initialize status filter
        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) {
            statusFilter.addEventListener('change', this.filterBookings.bind(this));
        }
    }

    async checkAuth() {
        try {
            const response = await fetch(`${this.baseURL}/api/admin/check`, {
                method: 'GET',
                credentials: 'include'
            });

            if (response.ok) {
                const user = await response.json();
                this.currentUser = user;
                this.showAdminPanel();
                this.loadBookings();
            } else {
                this.showLoginForm();
            }
        } catch (error) {
            console.error('Auth check error:', error);
            this.showLoginForm();
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const credentials = {
            username: formData.get('username').trim(),
            password: formData.get('password')
        };

        try {
            const submitButton = e.target.querySelector('.btn-submit');
            const originalText = submitButton.innerHTML;
            
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Entrando...';
            submitButton.disabled = true;

            const response = await fetch(`${this.baseURL}/api/admin/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify(credentials)
            });

            const result = await response.json();

            if (response.ok) {
                this.currentUser = result.user;
                this.showAdminPanel();
                this.loadBookings();
                this.showNotification('Login realizado com sucesso!', 'success');
            } else {
                this.showNotification(result.message || 'Credenciais inválidas', 'error');
            }

        } catch (error) {
            console.error('Login error:', error);
            this.showNotification('Erro de conexão. Tente novamente.', 'error');
        } finally {
            const submitButton = e.target.querySelector('.btn-submit');
            submitButton.innerHTML = '<i class="fas fa-sign-in-alt"></i> Entrar';
            submitButton.disabled = false;
        }
    }

    async handleLogout() {
        try {
            await fetch(`${this.baseURL}/api/admin/logout`, {
                method: 'POST',
                credentials: 'include'
            });

            this.currentUser = null;
            this.showLoginForm();
            this.showNotification('Logout realizado com sucesso!', 'info');
        } catch (error) {
            console.error('Logout error:', error);
            this.showNotification('Erro ao fazer logout', 'error');
        }
    }

    showLoginForm() {
        document.getElementById('loginSection').style.display = 'flex';
        document.getElementById('adminSection').style.display = 'none';
    }

    showAdminPanel() {
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('adminSection').style.display = 'block';
    }

    async loadBookings() {
        try {
            const response = await fetch(`${this.baseURL}/api/admin/bookings`, {
                method: 'GET',
                credentials: 'include'
            });

            if (response.ok) {
                this.bookings = await response.json();
                this.renderBookings();
                this.updateStats();
            } else {
                this.showNotification('Erro ao carregar agendamentos', 'error');
            }
        } catch (error) {
            console.error('Load bookings error:', error);
            this.showNotification('Erro de conexão ao carregar agendamentos', 'error');
        }
    }

    renderBookings(filteredBookings = null) {
        const bookingsList = document.getElementById('bookingsList');
        const bookingsToRender = filteredBookings || this.bookings;
        
        if (bookingsToRender.length === 0) {
            bookingsList.innerHTML = `
                <div class="no-bookings">
                    <i class="fas fa-calendar-times"></i>
                    <p>Nenhum agendamento encontrado</p>
                </div>
            `;
            return;
        }

        bookingsList.innerHTML = bookingsToRender.map(booking => `
            <div class="booking-item ${booking.status}">
                <div class="booking-header">
                    <div class="booking-info">
                        <h4>${booking.name}</h4>
                        <span class="status-badge status-${booking.status}">
                            ${this.getStatusText(booking.status)}
                        </span>
                    </div>
                    <div class="booking-actions">
                        ${booking.status === 'pending' ? `
                            <button class="btn-action btn-confirm" onclick="adminPanel.updateBookingStatus(${booking.id}, 'confirmed')">
                                <i class="fas fa-check"></i> Confirmar
                            </button>
                            <button class="btn-action btn-cancel" onclick="adminPanel.updateBookingStatus(${booking.id}, 'canceled')">
                                <i class="fas fa-times"></i> Cancelar
                            </button>
                        ` : ''}
                    </div>
                </div>
                
                <div class="booking-details">
                    <div class="booking-detail">
                        <i class="fas fa-phone"></i>
                        <span>${booking.phone}</span>
                    </div>
                    <div class="booking-detail">
                        <i class="fas fa-cut"></i>
                        <span>${this.getServiceText(booking.service)}</span>
                    </div>
                    <div class="booking-detail">
                        <i class="fas fa-calendar"></i>
                        <span>${this.formatDate(booking.date)}</span>
                    </div>
                    <div class="booking-detail">
                        <i class="fas fa-clock"></i>
                        <span>${booking.time}</span>
                    </div>
                </div>
                
                ${booking.notes ? `
                    <div class="booking-notes">
                        <strong>Observações:</strong> ${booking.notes}
                    </div>
                ` : ''}
                
                <div class="booking-meta">
                    <small>Agendado em: ${this.formatDateTime(booking.created_at)}</small>
                </div>
            </div>
        `).join('');
    }

    async updateBookingStatus(bookingId, newStatus) {
        try {
            const response = await fetch(`${this.baseURL}/api/admin/bookings/${bookingId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                this.showNotification(`Agendamento ${newStatus === 'confirmed' ? 'confirmado' : 'cancelado'} com sucesso!`, 'success');
                
                // Se confirmado, mostrar opção do WhatsApp
                if (newStatus === 'confirmed') {
                    const booking = this.bookings.find(b => b.id == bookingId);
                    if (booking) {
                        this.showWhatsAppOption(booking);
                    }
                }
                
                this.loadBookings(); // Reload bookings
            } else {
                const result = await response.json();
                this.showNotification(result.message || 'Erro ao atualizar status', 'error');
            }
        } catch (error) {
            console.error('Update status error:', error);
            this.showNotification('Erro de conexão ao atualizar status', 'error');
        }
    }

    filterBookings() {
        const statusFilter = document.getElementById('statusFilter');
        const selectedStatus = statusFilter.value;
        
        if (selectedStatus === '') {
            this.renderBookings();
        } else {
            const filteredBookings = this.bookings.filter(booking => booking.status === selectedStatus);
            this.renderBookings(filteredBookings);
        }
    }

    updateStats() {
        const stats = {
            total: this.bookings.length,
            pending: this.bookings.filter(b => b.status === 'pending').length,
            confirmed: this.bookings.filter(b => b.status === 'confirmed').length,
            canceled: this.bookings.filter(b => b.status === 'canceled').length
        };

        document.getElementById('totalBookings').textContent = stats.total;
        document.getElementById('pendingBookings').textContent = stats.pending;
        document.getElementById('confirmedBookings').textContent = stats.confirmed;
        document.getElementById('canceledBookings').textContent = stats.canceled;
    }

    getStatusText(status) {
        const statusMap = {
            pending: 'Pendente',
            confirmed: 'Confirmado',
            canceled: 'Cancelado'
        };
        return statusMap[status] || status;
    }

    getServiceText(service) {
        const serviceMap = {
            'corte': 'Corte de Cabelo',
            'barba': 'Barba',
            'corte-barba': 'Corte + Barba',
            'sobrancelha': 'Sobrancelha',
            'bigode': 'Bigode'
        };
        return serviceMap[service] || service;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }

    formatDateTime(dateTimeString) {
        const date = new Date(dateTimeString);
        return date.toLocaleString('pt-BR');
    }

    showWhatsAppOption(booking) {
        // Formatar a mensagem do WhatsApp
        const message = this.createWhatsAppMessage(booking);
        const phoneNumber = booking.phone.replace(/\D/g, ''); // Remove caracteres não numéricos
        const whatsappUrl = `https://wa.me/55${phoneNumber}?text=${encodeURIComponent(message)}`;
        
        // Criar modal ou popup com opção do WhatsApp
        const modal = document.createElement('div');
        modal.className = 'whatsapp-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <h3><i class="fab fa-whatsapp"></i> Enviar Confirmação</h3>
                <p><strong>Cliente:</strong> ${booking.name}</p>
                <p><strong>Telefone:</strong> ${booking.phone}</p>
                <div class="message-preview">
                    <p><strong>Mensagem:</strong></p>
                    <div class="message-text">${message.replace(/\n/g, '<br>')}</div>
                </div>
                <div class="modal-buttons">
                    <a href="${whatsappUrl}" target="_blank" class="btn-whatsapp">
                        <i class="fab fa-whatsapp"></i>
                        Abrir WhatsApp
                    </a>
                    <button class="btn-copy" onclick="adminPanel.copyMessage('${message.replace(/'/g, "\\'")}')">                        
                        <i class="fas fa-copy"></i>
                        Copiar Mensagem
                    </button>
                    <button class="btn-close" onclick="adminPanel.closeWhatsAppModal()">
                        <i class="fas fa-times"></i>
                        Fechar
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Fechar modal ao clicar fora
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeWhatsAppModal();
            }
        });
    }
    
    createWhatsAppMessage(booking) {
        const serviceNames = {
            'corte': 'Corte de Cabelo',
            'barba': 'Barba',
            'corte-barba': 'Corte + Barba',
            'sobrancelha': 'Sobrancelha',
            'bigode': 'Bigode'
        };
        
        const serviceName = serviceNames[booking.service] || booking.service;
        const date = new Date(booking.date).toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        
        return `🎯 *AGENDAMENTO CONFIRMADO* 🎯\n\n` +
               `Olá ${booking.name}! ✋\n\n` +
               `Seu agendamento foi confirmado com sucesso! 🎉\n\n` +
               `📋 *Detalhes do agendamento:*\n` +
               `👤 Cliente: ${booking.name}\n` +
               `✂️ Serviço: ${serviceName}\n` +
               `📅 Data: ${date}\n` +
               `⏰ Horário: ${booking.time}\n\n` +
               `📍 *Local:* Nando Corte - Dona Inês/PB\n\n` +
               `Nos vemos em breve! 💪\n` +
               `_Fernando Ferreira - Barbeiro Profissional_`;
    }
    
    copyMessage(message) {
        navigator.clipboard.writeText(message).then(() => {
            this.showNotification('Mensagem copiada para a área de transferência!', 'success');
        }).catch(() => {
            // Fallback para navegadores mais antigos
            const textArea = document.createElement('textarea');
            textArea.value = message;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showNotification('Mensagem copiada para a área de transferência!', 'success');
        });
    }
    
    closeWhatsAppModal() {
        const modal = document.querySelector('.whatsapp-modal');
        if (modal) {
            modal.remove();
        }
    }

    showNotification(message, type) {
        const notification = document.getElementById('notification');
        if (notification) {
            notification.textContent = message;
            notification.className = `notification ${type}`;
            notification.classList.add('show');

            setTimeout(() => {
                notification.classList.remove('show');
            }, 5000);
        }
    }
}

// Initialize admin panel
let adminPanel;
document.addEventListener('DOMContentLoaded', () => {
    adminPanel = new AdminPanel();
});
