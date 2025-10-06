
  class PasswordGenerator {
            constructor() {
                this.characters = {
                    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
                    lowercase: 'abcdefghijklmnopqrstuvwxyz',
                    numbers: '0123456789',
                    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
                };

                this.options = {
                    length: 16,
                    uppercase: true,
                    lowercase: true,
                    numbers: true,
                    symbols: false
                };

                this.initializeElements();
                this.setupEventListeners();
                this.updateLengthDisplay();
            }

            initializeElements() {
                this.passwordText = document.getElementById('passwordText');
                this.generateBtn = document.getElementById('generateBtn');
                this.copyBtn = document.getElementById('copyBtn');
                this.regenerateBtn = document.getElementById('regenerateBtn');
                this.lengthSlider = document.getElementById('lengthSlider');
                this.lengthValue = document.getElementById('lengthValue');
                this.strengthFill = document.getElementById('strengthFill');
                this.strengthText = document.getElementById('strengthText');
                this.notification = document.getElementById('notification');

                this.checkboxes = {
                    uppercase: document.getElementById('uppercaseCheck'),
                    lowercase: document.getElementById('lowercaseCheck'),
                    numbers: document.getElementById('numbersCheck'),
                    symbols: document.getElementById('symbolsCheck')
                };
            }
             setupEventListeners() {
                this.generateBtn.addEventListener('click', () => this.generatePassword());
                this.regenerateBtn.addEventListener('click', () => this.generatePassword());
                this.copyBtn.addEventListener('click', () => this.copyPassword());

                this.lengthSlider.addEventListener('input', (e) => {
                    this.options.length = parseInt(e.target.value);
                    this.updateLengthDisplay();
                    this.generatePassword();
                });

                // Checkbox event listeners
                document.querySelectorAll('.checkbox-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const option = item.dataset.option;
                        this.toggleOption(option);
                        this.generatePassword();
                    });
                });
            }

             toggleOption(option) {
                // Ensure at least one option is always selected
                const checkedCount = Object.values(this.options).filter((value, index) => 
                    index > 0 && value === true
                ).length;

                if (checkedCount === 1 && this.options[option] === true) {
                    this.showNotification('At least one character type must be selected', 'error');
                    return;
                }

                this.options[option] = !this.options[option];
                this.checkboxes[option].classList.toggle('checked');
            }

            updateLengthDisplay() {
                this.lengthValue.textContent = this.options.length;
            }

            generatePassword() {
                let charset = '';
                
                // Build character set based on options
                if (this.options.uppercase) charset += this.characters.uppercase;
                if (this.options.lowercase) charset += this.characters.lowercase;
                if (this.options.numbers) charset += this.characters.numbers;
                if (this.options.symbols) charset += this.characters.symbols;

                if (charset === '') {
                    this.showNotification('Please select at least one character type', 'error');
                    return;
                }

                 let password = '';
                
                // Ensure at least one character from each selected type
                if (this.options.uppercase) password += this.getRandomChar(this.characters.uppercase);
                if (this.options.lowercase) password += this.getRandomChar(this.characters.lowercase);
                if (this.options.numbers) password += this.getRandomChar(this.characters.numbers);
                if (this.options.symbols) password += this.getRandomChar(this.characters.symbols);

                // Fill the rest randomly
                for (let i = password.length; i < this.options.length; i++) {
                    password += this.getRandomChar(charset);
                }

                // Shuffle the password to avoid predictable patterns
                password = this.shuffleString(password);

                this.passwordText.textContent = password;
                this.passwordText.classList.add('fade-in');
                
                setTimeout(() => {
                    this.passwordText.classList.remove('fade-in');
                }, 500);

                this.calculateStrength(password);
            }

            getRandomChar(charset) {
                return charset.charAt(Math.floor(Math.random() * charset.length));
            }

            shuffleString(str) {
                const array = str.split('');
                for (let i = array.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [array[i], array[j]] = [array[j], array[i]];
                }
                return array.join('');
            }
             calculateStrength(password) {
                let score = 0;
                let feedback = '';

                // Length score
                if (password.length >= 12) score += 25;
                else if (password.length >= 8) score += 15;
                else if (password.length >= 6) score += 10;
                else score += 5;

                // Character variety score
                if (/[a-z]/.test(password)) score += 15;
                if (/[A-Z]/.test(password)) score += 15;
                if (/[0-9]/.test(password)) score += 15;
                if (/[^A-Za-z0-9]/.test(password)) score += 20;

                // Complexity bonus
                if (password.length >= 16 && /[a-z]/.test(password) && /[A-Z]/.test(password) && 
                    /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) {
                    score += 10;
                }

                // Determine strength level
                let strengthClass = '';
                if (score < 40) {
                    strengthClass = 'weak';
                    feedback = 'Weak';
                } else if (score < 60) {
                    strengthClass = 'fair';
                    feedback = 'Fair';
                } else if (score < 80) {
                    strengthClass = 'good';
                    feedback = 'Good';
                } else {
                    strengthClass = 'strong';
                    feedback = 'Strong';
                }

                this.strengthFill.className = `strength-fill ${strengthClass}`;
                this.strengthText.textContent = feedback;
            }

              async copyPassword() {
                const password = this.passwordText.textContent;
                
                if (password === 'Click "Generate" to create a password') {
                    this.showNotification('Generate a password first', 'error');
                    return;
                }

                try {
                    await navigator.clipboard.writeText(password);
                    this.showNotification('Password copied to clipboard!', 'success');
                } catch (err) {
                    // Fallback for older browsers
                    const textArea = document.createElement('textarea');
                    textArea.value = password;
                    document.body.appendChild(textArea);
                    textArea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textArea);
                    this.showNotification('Password copied to clipboard!', 'success');
                }
            }

            showNotification(message, type = 'success') {
                this.notification.textContent = message;
                this.notification.style.background = type === 'error' ? 
                    'rgba(244, 67, 54, 0.9)' : 'rgba(76, 175, 80, 0.9)';
                
                this.notification.classList.add('show');
                
                setTimeout(() => {
                    this.notification.classList.remove('show');
                }, 3000);
            }
        }

        // Initialize the password generator when page loads
        document.addEventListener('DOMContentLoaded', () => {
            new PasswordGenerator();
        });
        