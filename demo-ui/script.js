// Main script for HauntForge Demo UI
// Game and Medical demos are in separate files

// Add some interactive effects
document.addEventListener('DOMContentLoaded', () => {
    // Animate stats on load
    const stats = document.querySelectorAll('.stat-value');
    stats.forEach(stat => {
        const finalValue = stat.textContent;
        stat.textContent = '0';
        
        let current = 0;
        const target = parseInt(finalValue.replace(/[^0-9]/g, ''));
        const increment = target / 50;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                stat.textContent = finalValue;
                clearInterval(timer);
            } else {
                stat.textContent = Math.floor(current).toString();
            }
        }, 20);
    });
});
