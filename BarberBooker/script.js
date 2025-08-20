class BookingSystem {
    constructor() {
        this.baseURL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
            ? 'http://localhost:5000' 
            : 'https://your-backend-app.railway.app';
        
        this.initializeForm();
        this.setMinDate();
    }

    initializeForm() {
        const form = document.getElementById('bookingForm');
        if (form) {
            form.addEventListener('submit', this.handleSubmit.bind(this));
        }

        // Format phone number
        const phoneInput = document.getElementById('phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', this.formatPhone);
        }
    }

    setMinDate() {
        const dateInput = document.getElementById('date');
        if (dateInput) {
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            dateInput.min = tomorrow.toISOString().split('T')[0];
        }
    }

    formatPhone(e) {
        let value = e.target.value.replace(/\D/g, '');
        
        if (value.length >= 11) {
            value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
        } else if (value.length >= 7) {
            value = value.replace(/(\d{2})(\d{4})(\d+)/, '($1) $2-$3');
        } else if (value.length >= 3) {
            value = value.replace(/(\d{2})(\d+)/, '($1) $2');
        }
        
        e.target.value = value;
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const bookingData = {
            name: formData.get('name').trim(),
            phone: formData.get('phone').trim(),
            service: formData.get('service'),
            date: formData.get('date'),
            time: formData.get('time'),
            notes: formData.get('notes').trim() || null
        };

        // Validation
        if (!this.validateBookingData(bookingData)) {
            return;
        }

        try {
            const submitButton = e.target.querySelector('.btn-submit');
            const originalText = submitButton.innerHTML;
            
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Agendando...';
            submitButton.disabled = true;

            const response = await fetch(`${this.baseURL}/api/bookings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(bookingData)
            });

            const result = await response.json();

            if (response.ok) {
                this.showNotification('Agendamento realizado com sucesso! Aguarde confirmação.', 'success');
                e.target.reset();
                this.setMinDate(); // Reset min date after form reset
            } else {
                this.showNotification(result.message || 'Erro ao realizar agendamento.', 'error');
            }

        } catch (error) {
            console.error('Booking error:', error);
            this.showNotification('Erro de conexão. Tente novamente.', 'error');
        } finally {
            const submitButton = e.target.querySelector('.btn-submit');
            submitButton.innerHTML = '<i class="fas fa-calendar-plus"></i> Agendar Horário';
            submitButton.disabled = false;
        }
    }

    validateBookingData(data) {
        const errors = [];

        if (!data.name || data.name.length < 2) {
            errors.push('Nome deve ter pelo menos 2 caracteres');
        }

        if (!data.phone || data.phone.replace(/\D/g, '').length < 10) {
            errors.push('Telefone inválido');
        }

        if (!data.service) {
            errors.push('Selecione um serviço');
        }

        if (!data.date) {
            errors.push('Selecione uma data');
        } else {
            const selectedDate = new Date(data.date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate <= today) {
                errors.push('Data deve ser futura');
            }

            // Check if selected date is Sunday
            if (selectedDate.getDay() === 0) {
                errors.push('Não atendemos aos domingos');
            }
        }

        if (!data.time) {
            errors.push('Selecione um horário');
        }

        if (errors.length > 0) {
            this.showNotification(errors.join(', '), 'error');
            return false;
        }

        return true;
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

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BookingSystem();
});
