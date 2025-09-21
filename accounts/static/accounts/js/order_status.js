document.addEventListener('DOMContentLoaded', () => {
    // --- DOM SELECTORS ---
    const statusIconContainer = document.querySelector('.status-icon');
    const statusTextEl = document.getElementById('status-text');
    const statusDescriptionEl = document.getElementById('status-description');
    const countdownTimerEl = document.getElementById('countdown-timer');
    const timerContainer = document.getElementById('timer-container');
    const tokenDisplay = document.getElementById('token-display');

    // --- STATE ---
    const orderToken = window.location.pathname.split('/')[3]; // Get token from URL
    let countdownInterval;
    let statusCheckInterval;

    // --- FUNCTIONS ---

    /**
     * Updates the UI based on the order's current status.
     * @param {string} status - The current status of the order.
     */
    function updateStatusUI(status) {
        let icon = '';
        let text = '';
        let description = '';
        let iconColorClass = '';

        switch (status) {
            case 'accepted':
                icon = 'check-circle';
                text = 'Order Accepted!';
                description = `Your order has been accepted. Your token is ready.`;
                iconColorClass = 'accepted';
                stopCountdown();
                timerContainer.style.display = 'none'; // Hide timer
                break;
            case 'preparing':
                icon = 'clock';
                text = 'Order is being prepared...';
                description = 'The canteen is now preparing your delicious food.';
                iconColorClass = 'preparing'; // You can add a .preparing class to your CSS for a different color
                stopCountdown();
                timerContainer.style.display = 'none';
                break;
            case 'ready':
                icon = 'shopping-bag';
                text = 'Ready for Pickup!';
                description = 'Your order is ready. Please collect it from the counter.';
                iconColorClass = 'ready'; // You can add a .ready class to your CSS
                stopStatusChecker();
                break;
            case 'delivered':
                icon = 'smile';
                text = 'Order Delivered!';
                description = 'Thank you for your order. Enjoy your meal!';
                iconColorClass = 'delivered'; // You can add a .delivered class to your CSS
                stopStatusChecker();
                break;
            case 'cancelled':
                icon = 'x-circle';
                text = 'Order Declined';
                description = 'Your order has been declined by the canteen or the time ran out.';
                iconColorClass = 'cancelled';
                stopCountdown();
                stopStatusChecker();
                timerContainer.style.display = 'none';
                if(tokenDisplay) tokenDisplay.style.textDecoration = 'line-through';
                break;
            default: // 'pending'
                icon = 'loader';
                text = 'Waiting for Acceptance...';
                description = 'Your order has been sent to the canteen.';
                iconColorClass = 'pending';
                break;
        }

        statusIconContainer.innerHTML = `<i data-feather="${icon}" class="${status === 'pending' ? 'spin' : ''}"></i>`;
        feather.replace();
        statusTextEl.textContent = text;
        statusDescriptionEl.textContent = description;
        
        // Update icon color
        statusIconContainer.className = `status-icon ${iconColorClass}`;
    }
    
    /**
     * Starts the 5-minute countdown timer.
     */
    function startCountdown() {
        let duration = 5 * 60; // 5 minutes in seconds
        countdownInterval = setInterval(() => {
            const minutes = Math.floor(duration / 60).toString().padStart(2, '0');
            const seconds = (duration % 60).toString().padStart(2, '0');
            countdownTimerEl.textContent = `${minutes}:${seconds}`;

            if (--duration < 0) {
                stopCountdown();
                updateStatusUI('cancelled'); // Mark as cancelled if time runs out
            }
        }, 1000);
    }

    function stopCountdown() {
        clearInterval(countdownInterval);
    }
    
    /**
     * Periodically fetches the latest order status from the server.
     */
    function startStatusChecker() {
        statusCheckInterval = setInterval(() => {
            fetch(`/accounts/check-order-status/${orderToken}/`)
                .then(response => response.json())
                .then(data => {
                    if (data.status) {
                        updateStatusUI(data.status);
                    }
                })
                .catch(error => {
                    console.error('Error checking status:', error);
                    stopStatusChecker(); // Stop checking if there's an error
                });
        }, 5000); // Check every 5 seconds
    }

    function stopStatusChecker() {
        clearInterval(statusCheckInterval);
    }

    // --- INITIALIZATION ---
    // Check the status once immediately on page load
    fetch(`/accounts/check-order-status/${orderToken}/`)
        .then(response => response.json())
        .then(data => {
            if (data.status) {
                updateStatusUI(data.status);
                // Only start timers if the order is still pending
                if(data.status === 'pending'){
                    startCountdown();
                    startStatusChecker();
                }
            }
        });
});
